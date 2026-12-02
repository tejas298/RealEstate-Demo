import { ENQUIRY_URL } from '../data/saniket.js';

// Opens Saniket's own enquiry portal in a new tab.
export function openEnquiry() {
  const a = document.createElement('a');
  a.href = ENQUIRY_URL;
  a.target = '_blank';
  a.rel = 'noopener';
  a.click();
}
