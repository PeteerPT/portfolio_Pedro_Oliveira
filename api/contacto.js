import { contact } from '../server/contact.mjs';
export default { fetch(request) { return contact(request, process.env); } };
