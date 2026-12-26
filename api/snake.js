import { snake } from '../server/snake.mjs';
export default { fetch(request) { return snake(request, process.env); } };
