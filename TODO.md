# TODO - Apply Now Button Functionality

## Task: Make "Apply Now" buttons functional directing clients to a form submitted to admin email and WhatsApp

### Plan:

1. [x] Add Application Form Modal to jobs.html

   - Form fields: Name, Email, Phone, Cover Letter, Resume (file upload)
   - Hidden fields: Job Title, Company, Location
   - Submit button for form
   - Success modal for confirmation

2. [x] Update script.js with application handling

   - Add click handlers to all "Apply Now" buttons
   - Populate modal with job details when opened
   - Handle form submission via Formspree (email)
   - Send WhatsApp notification via WhatsApp API
   - Form validation (file size, required fields)

3. [ ] Configuration needed (placeholder values added)

   - FORMSPREE_ENDPOINT: Replace with actual Formspree form URL
   - ADMIN_WHATSAPP: Replace with admin's WhatsApp number (with country code)

4. [ ] Test the functionality

### Files modified:

- jobs.html - Added application modal and success modal
- script.js - Added application form handling logic

### How to configure:

1. **Formspree**:
   - Go to https://formspree.io/ and create a free account
   - Create a new form and get your form ID
   - Replace `YOUR_FORMSPREE_ID` in script.js with your actual form ID
2. **WhatsApp**:
   - Replace `1234567890` in script.js with admin's WhatsApp number (with country code, no + symbol)
   - Example: For +1-234-567-8900, use `1234567890`
