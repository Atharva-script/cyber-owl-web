import smtplib
import os
import json
import time
import socket
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed

# Try importing Jinja2
try:
    from jinja2 import Environment, FileSystemLoader, select_autoescape
except ImportError:
    print("Warning: Jinja2 not found. Email templating will fail.")

class EmailManager:
    def __init__(self, email_user, email_pass, queue_file='email_queue.json'):
        self.email_user = email_user
        self.email_pass = email_pass
        self.base_dir = os.path.dirname(__file__)
        self.template_dir = os.path.join(self.base_dir, 'templates')
        self.queue_file = os.path.join(self.base_dir, queue_file)
        
        # Initialize Jinja2 Environment
        try:
            self.env = Environment(
                loader=FileSystemLoader(self.template_dir),
                autoescape=select_autoescape(['html', 'xml'])
            )
        except Exception as e:
            print(f"Failed to initialize Jinja2 environment: {e}")
            self.env = None

        self._load_queue_count()

    def _load_queue_count(self):
        if os.path.exists(self.queue_file):
            try:
                with open(self.queue_file, 'r') as f:
                    queue = json.load(f)
                    print(f"Email System Initialized. {len(queue)} emails pending in queue.")
            except:
                print("Email System Initialized. Queue is empty or corrupted.")
        else:
            print("Email System Initialized. No pending emails.")

    def _check_internet(self):
        """Checks if there is an active internet connection."""
        try:
            # Connect to a public DNS server (Google's) to check connectivity
            socket.create_connection(("8.8.8.8", 53), timeout=3)
            return True
        except OSError:
            return False

    def _save_to_queue(self, email_data):
        """Saves a failed email to the JSON queue file."""
        queue = []
        if os.path.exists(self.queue_file):
            try:
                with open(self.queue_file, 'r') as f:
                    content = f.read()
                    if content:
                        queue = json.loads(content)
            except json.JSONDecodeError:
                pass # corrupted file, start fresh
        
        # Add timestamp
        email_data['timestamp'] = datetime.now().isoformat()
        queue.append(email_data)
        
        with open(self.queue_file, 'w') as f:
            json.dump(queue, f, indent=4)
        
        print(f"Connection failed. Email to {email_data.get('recipient')} saved to queue.")

    def send_email(self, recipient, subject, template_name, image_path=None, image_cid=None, placeholders=None, urgent=False):
        """
        Sends an email. If sending fails due to connection, adds to queue.
        
        Args:
            recipient (str): Email address.
            subject (str): Subject line.
            template_name (str): Template filename.
            image_path (str, optional): Image filename.
            image_cid (str, optional): Content-ID for image.
            placeholders (dict, optional): Data to inject into template.
            urgent (bool): If True, does not queue on fail (raises error).
        """
        
        email_data = {
            'recipient': recipient,
            'subject': subject,
            'template_name': template_name,
            'image_path': image_path,
            'image_cid': image_cid,
            'placeholders': placeholders or {}
        }

        if not self._check_internet():
            if not urgent:
                print("No internet connection detected. Queuing email.")
                self._save_to_queue(email_data)
                return False
            else:
                print("No internet connection and email is marked urgent. Failed.")
                return False

        return self._perform_send(email_data)

    def send_bulk_emails(self, email_list, max_workers=5):
        """
        Sends multiple emails concurrently.

        Args:
            email_list (list): List of dicts, each containing arguments for send_email
                               (recipient, subject, template_name, etc.)
            max_workers (int): Number of parallel threads.
        """
        if not email_list:
            return

        print(f"Starting bulk send for {len(email_list)} emails...")
        
        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = []
            for email_args in email_list:
                # Submit each email task to the thread pool
                futures.append(
                    executor.submit(self.send_email, **email_args)
                )
            
            # Wait for all to complete
            for future in as_completed(futures):
                try:
                    future.result()
                except Exception as e:
                    print(f"One of the bulk emails failed with exception: {e}")
        
        print("Bulk send execution finished.")

    def _perform_send(self, email_data):
        """Internal method to actually execute the SMTP send."""
        recipient = email_data.get('recipient')
        subject = email_data.get('subject')
        template_name = email_data.get('template_name')
        image_path = email_data.get('image_path')
        image_cid = email_data.get('image_cid')
        placeholders = email_data.get('placeholders', {})

        try:
            msg = MIMEMultipart()
            msg['From'] = f"Cyber Owl System <{self.email_user}>"
            msg['To'] = recipient
            msg['Subject'] = subject

            # Render template with Jinja2
            if self.env:
                try:
                    template = self.env.get_template(template_name)
                    # Pass the whole dict as kwargs to render
                    html_content = template.render(**placeholders)
                except Exception as template_err:
                    print(f"Template rendering failed: {template_err}. Falling back to empty body.")
                    html_content = f"<p>Error rendering email template: {template_err}</p>"
            else:
                 html_content = "<p>Email system error: Template engine not initialized.</p>"

            msg.attach(MIMEText(html_content, 'html'))

            if image_path and image_cid:
                # Resolve path
                full_img_path = image_path
                if not os.path.isabs(image_path):
                     full_img_path = os.path.join(self.template_dir, image_path)
                
                if os.path.exists(full_img_path):
                    with open(full_img_path, 'rb') as f:
                        img_data = f.read()
                        image = MIMEImage(img_data)
                        image.add_header('Content-ID', f'<{image_cid}>')
                        image.add_header('Content-Disposition', 'inline', filename=os.path.basename(image_path))
                        msg.attach(image)



            server = smtplib.SMTP('smtp.gmail.com', 587)
            server.starttls()
            server.login(self.email_user, self.email_pass)
            server.send_message(msg)
            server.quit()
            print(f"Email sent successfully to {recipient}.")
            return True

        except Exception as e:
            print(f"Failed to send email: {e}")
            # If it's a connection error, save to queue
            # (In a real app, strictly filter for connection errors vs auth errors)
            if "socket" in str(e).lower() or "connection" in str(e).lower() or "timeout" in str(e).lower():
                 self._save_to_queue(email_data)
            return False

    def process_queue(self):
        """Attempts to send all emails currently in the queue."""
        if not os.path.exists(self.queue_file):
            print("Queue is empty.")
            return

        if not self._check_internet():
            print("Cannot process queue: No internet connection.")
            return

        try:
            with open(self.queue_file, 'r') as f:
                queue = json.load(f)
        except:
            print("Could not read queue file.")
            return

        if not queue:
            print("Queue is empty.")
            return

        print(f"Processing {len(queue)} queued emails...")
        
        remaining_queue = []
        success_count = 0

        for email_data in queue:
            print(f"Retrying email to {email_data.get('recipient')}...")
            success = self._perform_send(email_data)
            if success:
                success_count += 1
            else:
                remaining_queue.append(email_data)

        # Update queue file
        with open(self.queue_file, 'w') as f:
            json.dump(remaining_queue, f, indent=4)
        
        print(f"Queue processing complete. {success_count} sent, {len(remaining_queue)} remaining.")
