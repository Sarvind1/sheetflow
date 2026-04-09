#!/usr/bin/env python3
"""
PDF Footer Remover - Removes bottom 15% of each page (e.g., advertisements)
"""

import sys
from PyPDF2 import PdfReader, PdfWriter
from PyPDF2.generic import RectangleObject


def remove_bottom_section(input_pdf_path, output_pdf_path, bottom_percentage=15):
    """
    Remove the bottom section of each page in a PDF.

    Args:
        input_pdf_path: Path to input PDF file
        output_pdf_path: Path to output PDF file
        bottom_percentage: Percentage of page height to remove from bottom (default: 15)
    """
    try:
        # Read the input PDF
        reader = PdfReader(input_pdf_path)
        writer = PdfWriter()

        # Process each page
        for page_num, page in enumerate(reader.pages):
            # Get the page dimensions
            mediabox = page.mediabox
            lower_left_x = float(mediabox.lower_left[0])
            lower_left_y = float(mediabox.lower_left[1])
            upper_right_x = float(mediabox.upper_right[0])
            upper_right_y = float(mediabox.upper_right[1])

            # Calculate the height to remove
            page_height = upper_right_y - lower_left_y
            height_to_remove = page_height * (bottom_percentage / 100)

            # Create new cropped dimensions (remove bottom section)
            new_lower_y = lower_left_y + height_to_remove

            # Set the new crop box
            page.mediabox = RectangleObject([
                lower_left_x,
                new_lower_y,
                upper_right_x,
                upper_right_y
            ])

            # Add the cropped page to the writer
            writer.add_page(page)

            print(f"Processed page {page_num + 1}/{len(reader.pages)}")

        # Write the output PDF
        with open(output_pdf_path, 'wb') as output_file:
            writer.write(output_file)

        print(f"\n✓ Success! Created: {output_pdf_path}")
        print(f"  Removed bottom {bottom_percentage}% from {len(reader.pages)} page(s)")

    except FileNotFoundError:
        print(f"Error: File '{input_pdf_path}' not found")
        sys.exit(1)
    except Exception as e:
        print(f"Error processing PDF: {str(e)}")
        sys.exit(1)


def main():
    if len(sys.argv) < 2:
        print("Usage: python remove_pdf_footer.py <input.pdf> [output.pdf] [percentage]")
        print("\nExamples:")
        print("  python remove_pdf_footer.py document.pdf")
        print("  python remove_pdf_footer.py document.pdf output.pdf")
        print("  python remove_pdf_footer.py document.pdf output.pdf 20")
        sys.exit(1)

    input_pdf = sys.argv[1]

    # Set output filename (default: add '_cropped' suffix)
    if len(sys.argv) >= 3:
        output_pdf = sys.argv[2]
    else:
        if input_pdf.lower().endswith('.pdf'):
            output_pdf = input_pdf[:-4] + '_cropped.pdf'
        else:
            output_pdf = input_pdf + '_cropped.pdf'

    # Set percentage to remove (default: 15%)
    percentage = 10
    if len(sys.argv) >= 4:
        try:
            percentage = float(sys.argv[3])
            if not 0 < percentage < 100:
                print("Error: Percentage must be between 0 and 100")
                sys.exit(1)
        except ValueError:
            print("Error: Invalid percentage value")
            sys.exit(1)

    remove_bottom_section(input_pdf, output_pdf, percentage)


if __name__ == "__main__":
    main()
