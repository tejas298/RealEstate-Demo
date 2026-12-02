import { $, toast } from './dom.js';

// Front-end only: connect the submit handler to your CRM / email service.
const dialog = $('#enquiry');
export function openEnquiry(context) {
  $('#enquiry-context').textContent = context ? `About: ${context}` : "Tell us when you'd like to visit.";
  dialog.showModal();
}
dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'ok') {
    toast("Request recorded. This demo doesn't send it anywhere yet.");
    $('#enquiry-form').reset();
  }
});
