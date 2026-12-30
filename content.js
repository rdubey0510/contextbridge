(() => { if (window.__contextbridge) return; window.__contextbridge = 1;
const PROMPT_BANAO = `Ruko, aage kaam karne se pehle is poori chat ka context banao taaki main dusre AI model pe jaa saku aur use kuch samjhana na pade.

context sirf in do line ke beech me likho, aur kuch mat likho:

===CONTEXT START===
PROJECT: (naam)
KYA BAN RAHA HAI: (2 line)
FAISLE / TECH: (jo tay ho chuka, badalna nahi hai)
AB TAK BAN GAYA: (list)
ATKA HU / AGLA KAAM: (list)
GALTIYA JO HO CHUKI: (jo try kiya aur nahi chala)
===CONTEXT END===

Agar chat me purana context chipka hai to use dohrana mat, sirf sabse taaza sthiti likho.
Jo kaam ho chuka hai use ATKA HU se hata ke AB TAK BAN GAYA me dalo.
context 30 line se zyada na ho. Code mat likho, sirf baat likho.`;

function chatUthao() {
  const hisse = [];
  const nodes = document.querySelectorAll(
    '[data-message-author-role], [data-testid^="conversation-turn"], article, [data-testid="user-message"], .font-claude-response, user-query, model-response'
  );
  nodes.forEach(n => {
    const text = n.innerText ? n.innerText.trim() : '';
    if (text.length > 20) hisse.push(text);
  });
  let chat = [...new Set(hisse)].join('\n\n');
  if (chat.length < 100) {
    chat = document.body.innerText
      .replace('1. Context Banao', '')
      .replace('2. Context Uthao', '')
      .replace('3. Token Khatm? Chat Uthao', '')
      .trim();
  }
  if (chat.length > 30000) chat = chat.slice(-30000);
  return chat;
}

function lastContext() {
  const text = document.body.innerText;
  const start = text.lastIndexOf('===CONTEXT START===');
  const end = text.lastIndexOf('===CONTEXT END===');
  if (start === -1 || end === -1) return null;
  return text.slice(start, end + 17);
}

function copyKaro(text, btn, msg) {
  navigator.clipboard.writeText(text).then(() => {
    const purana = btn.textContent;
    btn.textContent = msg;
    setTimeout(() => btn.textContent = purana, 2500);
  });
}

function inputMeDalo(text) {
  const box = document.querySelector('#prompt-textarea, div[contenteditable="true"], rich-textarea div[contenteditable="true"]');
  if (!box) return false;
  box.focus();
  document.execCommand('insertText', false, text);
  return true;
}

function buttonBanao(text, kaam) {
  const b = document.createElement('button');
  b.textContent = text;
  b.style.cssText = 'background:#111;color:#fff;border:1px solid #444;border-radius:999px;padding:8px 14px;font-size:13px;cursor:pointer';
  b.onclick = () => kaam(b);
  return b;
}

const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:99999;display:flex;gap:8px';

bar.appendChild(buttonBanao('1. Context Banao', b => {
  if (!inputMeDalo(PROMPT_BANAO)) copyKaro(PROMPT_BANAO, b, 'Copy ho gaya, paste karo');
}));

bar.appendChild(buttonBanao('2. Context Uthao', b => {
  const ctx = lastContext();
  if (!ctx) { b.textContent = 'Context nahi mila'; setTimeout(() => b.textContent = '2. Context Uthao', 2500); return; }
  copyKaro('Main ek project pe kaam kar raha hu. Neeche uska context hai.\nIsi ke aage se kaam karo. Jo faisle ho chuke hai unhe bina wajah mat badlo.\nPehle 2 line me batao tumhe kya samajh aaya, fir agla kaam shuru karo.\n\n' + ctx, b, 'Copy ho gaya, dusre AI pe paste karo');
  const file = new Blob(['# PROJECT_STATE\n\n' + ctx], { type: 'text/markdown' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = 'PROJECT_STATE.md';
  a.click();
}));

bar.appendChild(buttonBanao('3. Token Khatm? Chat Uthao', b => {
  const chat = chatUthao();
  if (!chat) { b.textContent = 'Chat nahi mili'; return; }
  copyKaro('Main dusre AI pe project kar raha tha, waha token khatm ho gaya. Neeche us poori chat ki copy hai.\nPehle isse samjho: kya ban raha hai, kya faisle ho chuke, kaha tak ban gaya, aage kya karna hai.\nPehle 2 line me batao tumhe kya samajh aaya, fir wahi se kaam aage badhao. Kuch dobara mat pucho jo chat me likha hai.\n\n===PURANI CHAT===\n' + chat + '\n===CHAT KHATM===', b, 'Chat copy ho gayi, dusre AI pe paste karo');
}));

document.body.appendChild(bar);
})();