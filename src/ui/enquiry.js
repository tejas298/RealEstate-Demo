import { ENQUIRY_URL } from '../data/company.js';

// Enquiries go to the Contact page form.
export function openEnquiry() {
  location.hash = ENQUIRY_URL;
}
