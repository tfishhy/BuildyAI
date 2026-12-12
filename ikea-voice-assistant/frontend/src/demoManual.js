// Sample manual for the public demo walkthrough and the `?demo` dev preview.
// The steps are written for this demo; they are not IKEA's own instructions.
import tour from './tour/tour.json';

export const demoManual = {
  ...tour.manual,
  // Hand-drawn sample pictures for demo mode only (steps 1, 3 and 6).
  demoDrawings: [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><g fill="none" stroke="#1B1916" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M60 200 220 120 340 180 180 260Z"/><path d="M60 200v12l120 60v-12M180 272l160-80v-12"/><ellipse cx="130" cy="196" rx="7" ry="4"/><ellipse cx="180" cy="171" rx="7" ry="4"/><ellipse cx="230" cy="146" rx="7" ry="4"/><path d="M123 150v-26a7 4 0 0 1 14 0v26a7 4 0 0 1-14 0Z"/><path d="M173 125v-26a7 4 0 0 1 14 0v26a7 4 0 0 1-14 0Z"/><path d="M130 158v22M180 133v22"/><path d="M124 174l6 8 6-8M174 149l6 8 6-8"/></g></svg>`,
    null,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><g fill="none" stroke="#1B1916" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M60 40v220l26 14V54Z"/><path d="M60 40l26 14 20-10-26-14Z"/><path d="M86 54l20-10v220l-20 10"/><path d="M106 70h14M106 100h14"/><path d="M120 66a4 4 0 0 1 0 8M120 96a4 4 0 0 1 0 8"/><path d="M190 62 330 62 350 76 210 76Z"/><path d="M190 62v20l20 14V76M210 96h140V76"/><path d="M182 86h-48M146 78l-12 8 12 8"/><circle cx="300" cy="69" r="6"/><path d="M296 69h8"/><path d="M286 50a18 10 0 0 1 28 0"/><path d="M312 44l3 7-7 1"/></g></svg>`,
    null,
    null,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><g fill="none" stroke="#1B1916" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M300 20v260"/><path d="M300 20l40-20M300 280l40-20"/><path d="M120 60h170v200H120Z"/><path d="M120 60l30-16h150"/><path d="M205 60v200M120 160h170"/><path d="M266 46h30v-16"/><path d="M276 38l24 0"/><path d="M330 34h-28M310 28l-8 6 8 6"/><circle cx="281" cy="46" r="2.5" fill="#1B1916"/></g></svg>`,
  ],
};
