import os
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_blackbook():
    doc = Document()
    
    # Set default font
    style = doc.styles['Normal']
    style.font.name = 'Times New Roman'
    style.font.size = Pt(12)

    def add_figure(path, title, fig_num):
        if not os.path.exists(path):
            print(f"Warning: File not found {path}")
            return fig_num
        
        # Add image
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(path, width=Inches(5.5))
        
        # Add caption
        caption = doc.add_paragraph()
        caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption_run = caption.add_run(f"Figure {fig_num}: {title}")
        caption_run.bold = True
        
        return fig_num + 0.01

    fig_counter = 7.23

    # Website Screenshots
    website_images = [
        (r"C:\Users\saqla\.gemini\antigravity\brain\7a516f97-d1df-4c9b-9b9c-08f85797bf1e\hero_section_1773770274335.png", "Cyber Owl Website - Hero Section"),
        (r"C:\Users\saqla\.gemini\antigravity\brain\7a516f97-d1df-4c9b-9b9c-08f85797bf1e\installation_readiness_section_1773770300414.png", "Installation Readiness & System Requirements"),
        (r"C:\Users\saqla\.gemini\antigravity\brain\7a516f97-d1df-4c9b-9b9c-08f85797bf1e\installation_steps_full_width_1773770312493.png", "Full Installation Guide Layout")
    ]

    doc.add_heading('7.3 Website Interface', level=2)
    for path, title in website_images:
        fig_counter = round(add_figure(path, title, fig_counter), 2)

    # Installation Process Screenshots
    mjbb_dir = r"C:\Users\saqla\Downloads\mjbb"
    mjbb_images = sorted([f for f in os.listdir(mjbb_dir) if f.endswith('.png')])
    
    doc.add_page_break()
    doc.add_heading('7.4 Installation Process (Windows)', level=2)
    
    install_titles = [
        "Windows Installer - Security Password",
        "Select Destination Location",
        "Select Start Menu Folder",
        "Select Additional Tasks",
        "Ready to Install",
        "Installation Progress",
        "Installation Completed"
    ]

    for i, img_name in enumerate(mjbb_images):
        path = os.path.join(mjbb_dir, img_name)
        title = install_titles[i] if i < len(install_titles) else f"Installation Step {i+1}"
        fig_counter = round(add_figure(path, title, fig_counter), 2)

    output_path = r"C:\Users\saqla\Downloads\CyberOwl_Technical_Visuals_v2.docx"
    doc.save(output_path)
    print(f"Document saved to: {output_path}")

if __name__ == "__main__":
    create_blackbook()
