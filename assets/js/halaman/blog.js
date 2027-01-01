import { mulai } from '../inti/kerangka.js';
import { tampilBlog } from '../fitur/blog.js';
import { muatRingkasan } from '../fitur/interaksi.js';

mulai('blog', data => { tampilBlog(data); muatRingkasan(); });
