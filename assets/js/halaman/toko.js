import { mulai } from '../inti/kerangka.js';
import { tampilToko } from '../fitur/toko.js';
import { muatRingkasan } from '../fitur/interaksi.js';

mulai('toko', data => { tampilToko(data); muatRingkasan(); });
