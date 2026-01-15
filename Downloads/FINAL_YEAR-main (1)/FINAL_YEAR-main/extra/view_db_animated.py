from rich.console import Console
from rich.table import Table
from rich.progress import track
from rich import box
import sqlite3
import os
import time

console = Console()

def view_db_animated():
    console.clear()
    console.print("[bold cyan]╔════════════════════════════════════════╗[/bold cyan]")
    console.print("[bold cyan]║      CYBER OWL DATABASE VIEWER         ║[/bold cyan]")
    console.print("[bold cyan]╚════════════════════════════════════════╝[/bold cyan]")
    print()

    # DB is in parent directory relative to this script
    current_dir = os.path.dirname(os.path.abspath(__file__))
    parent_dir = os.path.dirname(current_dir)
    db_path = os.path.join(parent_dir, 'users.db')

    if not os.path.exists(db_path):
         console.print(f"[bold red]❌ Database not found at {db_path}[/bold red]")
         return

    try:
        with console.status("[bold green]Connecting to database...[/bold green]", spinner="dots"):
            time.sleep(1) # Fake delay for effect
            conn = sqlite3.connect(db_path)
            conn.row_factory = sqlite3.Row
            c = conn.cursor()
            c.execute("SELECT * FROM users")
            rows = c.fetchall()
            conn.close()

        if not rows:
            console.print("[yellow]Database is empty.[/yellow]")
            return

        table = Table(box=box.ROUNDED, show_lines=True)
        
        # Add columns dynamically
        if rows:
            columns = rows[0].keys()
            for col in columns:
                table.add_column(col.capitalize(), style="cyan", no_wrap=False)

        # Add rows with animation
        for row in track(rows, description="[green]Loading users...[/green]"):
            time.sleep(0.05) # Small delay for animation
            vals = [str(val) if val is not None else "" for val in row]
            table.add_row(*vals)

        console.print(table)
        console.print(f"\n[bold green]✓ Successfully loaded {len(rows)} users.[/bold green]")

    except Exception as e:
        console.print(f"[bold red]Error reading database: {e}[/bold red]")

if __name__ == "__main__":
    view_db_animated()
