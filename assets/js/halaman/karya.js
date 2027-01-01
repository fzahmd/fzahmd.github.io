import { mulai } from '../inti/kerangka.js';
import { tampilKarya } from '../fitur/karya.js';
import { muatRingkasan } from '../fitur/interaksi.js';

mulai('karya', data => { tampilKarya(data); muatRingkasan(); });
