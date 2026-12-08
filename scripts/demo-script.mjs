// Writes DEMO_SCRIPT.md (English + Gujarati presenter script) from src/demo/steps.js.
// Run: npm run demo:script
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEMO_STEPS, DEMO_FAMILY, DEMO_MEMBER, DEMO_BHET, DEMO_STAFF } from '../src/demo/steps.js';

const out = fileURLToPath(new URL('../DEMO_SCRIPT.md', import.meta.url));

const L = {
  en: {
    h1: 'Shree Moti Haveli Yatra Seva – Demo Script',
    intro: 'Read the **Say** part aloud, then do the **Do** part on screen. The same steps appear inside the app in the demo panel (bottom right), with buttons that fill the forms for you.',
    prep: 'Before the demo',
    prepList: [
      'Run `npm run demo`. The app opens with the demo panel.',
      'If you have shown the demo before, go to the last step and press **Reset demo data**.',
      'Use a laptop for the trust screens. To show the yatri side on a real phone, open the same address on the phone (both on the same Wi-Fi, `npm run demo -- --host`).',
      'Keep the panel open; minimise it with the – button when the audience should see the full screen.',
    ],
    data: 'Demo data used',
    family: 'Family booked in step 3',
    member: 'Member who logs in',
    bhet: 'Bhet',
    logins: 'Logins',
    admin: 'Trust (admin)',
    staff: 'Staff (sevak)',
    say: 'Say', do: 'Do', buttons: 'Panel buttons', step: 'Step',
    child: 'child, no phone',
  },
  gu: {
    h1: 'શ્રી મોતી હવેલી યાત્રા સેવા – ડેમો સ્ક્રિપ્ટ',
    intro: '**બોલો** ભાગ મોટેથી વાંચો, પછી **કરો** ભાગ સ્ક્રીન પર કરો. આ જ પગલાં એપમાં ડેમો પેનલમાં (નીચે જમણી બાજુ) દેખાય છે, ફોર્મ ભરવાના બટન સાથે.',
    prep: 'ડેમો પહેલાં',
    prepList: [
      '`npm run demo` ચલાવો. એપ ડેમો પેનલ સાથે ખુલશે.',
      'પહેલાં ડેમો બતાવ્યો હોય તો છેલ્લા પગલે જઈ **ડેમો ડેટા ફરી લાવો** દબાવો.',
      'ટ્રસ્ટની સ્ક્રીન લેપટોપ પર બતાવો. યાત્રીની બાજુ ફોનમાં બતાવવા એ જ સરનામું ફોનમાં ખોલો (એક જ Wi-Fi, `npm run demo -- --host`).',
      'પેનલ ખુલ્લી રાખો; આખી સ્ક્રીન બતાવવી હોય ત્યારે – બટનથી નાની કરો.',
    ],
    data: 'ડેમો ડેટા',
    family: 'પગલું 3 માં બુક થતો પરિવાર',
    member: 'લૉગિન કરનાર સભ્ય',
    bhet: 'ભેટ',
    logins: 'લૉગિન',
    admin: 'ટ્રસ્ટ (એડમિન)',
    staff: 'સેવક',
    say: 'બોલો', do: 'કરો', buttons: 'પેનલ બટન', step: 'પગલું',
    child: 'બાળક, ફોન નહીં',
  },
};

function section(lang) {
  const t = L[lang];
  const lines = [];
  lines.push(`## ${lang === 'en' ? 'English' : 'ગુજરાતી'}`, '');
  lines.push(t.intro, '');
  lines.push(`### ${t.prep}`, '');
  t.prepList.forEach((x) => lines.push(`- [ ] ${x}`));
  lines.push('');
  lines.push(`### ${t.data}`, '');
  lines.push(`- **${t.logins}:** ${t.admin} \`admin@motihaveli.test\` / \`admin123\` · ${t.staff} ${DEMO_STAFF.name} \`${DEMO_STAFF.email}\` / \`${DEMO_STAFF.password}\``);
  lines.push(`- **${t.family}:** ${DEMO_FAMILY.name}, ${DEMO_FAMILY.city} – Gold, 3 ${lang === 'en' ? 'persons' : 'વ્યક્તિ'}, ${lang === 'en' ? 'password' : 'પાસવર્ડ'} \`${DEMO_FAMILY.password}\``);
  DEMO_FAMILY.persons.forEach((p) => lines.push(`  - ${p.name}, ${p.age} – ${p.phone ? `\`${p.phone}\` · \`${p.email}\`` : t.child}`));
  lines.push(`- **${t.member}:** \`${DEMO_MEMBER.email}\` / \`${DEMO_MEMBER.password}\``);
  lines.push(`- **${t.bhet}:** ₹${DEMO_BHET.amount}, PAN \`${DEMO_BHET.pan}\``);
  lines.push('');

  DEMO_STEPS.forEach((s, i) => {
    lines.push(`### ${t.step} ${i + 1}. ${s.title[lang]}`, '');
    lines.push(`**${t.say}:** ${s.say[lang]}`, '');
    lines.push(`**${t.do}:**`, '');
    s.do[lang].forEach((d, k) => lines.push(`${k + 1}. ${d}`));
    if (s.actions?.length) {
      lines.push('', `*${t.buttons}:* ${s.actions.map((a) => `\`${a.time ? a.time + ' ' : ''}${a.label[lang]}\``).join(', ')}`);
    }
    lines.push('');
  });
  return lines.join('\n');
}

const md = [
  `# ${L.en.h1}`,
  `# ${L.gu.h1}`,
  '',
  '> Generated from `src/demo/steps.js` by `npm run demo:script`. Edit the steps there, then run the command again.',
  '',
  section('en'),
  '---',
  '',
  section('gu'),
].join('\n');

writeFileSync(out, md, 'utf8');
console.log(`Wrote ${out} (${DEMO_STEPS.length} steps)`);
