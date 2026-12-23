/* 주요 인물 얼굴 (Retro Diffusion으로 제작한 64×64 도트 초상화). PFACE(id, canvas) → 그렸으면 true */
window.PFACE = (() => {
  const src = (document.currentScript && document.currentScript.src) || location.href;
  const base = src.replace(/[^/]*$/, '') + 'faces/';
  const IDS = ['shepboy', 'titius', 'roadguard', 'cityguard', 'aqworker', 'ananias', 'julius', 'aquila', 'baker', 'barn', 'bee', 'boy', 'caravan', 'centurion', 'crip', 'crispus', 'damaris', 'demet', 'dion', 'disc', 'disc2', 'elder', 'elder2', 'elder3', 'eunice', 'eutych', 'farmer', 'fisher', 'fishwife', 'gaius', 'girl', 'guard', 'herbal', 'jailer', 'jewlead', 'julia', 'kid', 'kid2', 'kid3', 'kid4', 'lois', 'lucius', 'luke', 'lydia', 'magus', 'maltese', 'maltese2', 'man', 'man1', 'man2', 'manaen', 'mark', 'merch', 'mother', 'old', 'paul', 'peter', 'phil', 'phil2', 'philip', 'porter', 'potter', 'priest', 'prisc', 'prisoner', 'romebro', 'romebro2', 'roper', 'sailor', 'saul', 'scribe', 'shep', 'silas', 'simeon', 'smith', 'smith1', 'smith2', 'soldier', 'spice', 'tim', 'toll', 'trader', 'tribune', 'vine', 'weaver', 'widow', 'wom', 'woman1', 'worker'];
  const C = {}, HAS = new Set(IDS); const load = (id) => { if (!C[id] && HAS.has(id)) { const im = new Image(); im.src = base + id + '.png'; C[id] = im; } return C[id]; };
  const all = () => IDS.forEach(load); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', all); else all(); /* 이야기 코드를 먼저 받게: 얼굴 88장은 그 뒤에 */
  return (id, cv) => {
    const im = load(id); if (!im || !im.complete || !im.naturalWidth) return false;
    if (cv.width !== 64) { cv.width = 64; cv.height = 64; }
    const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 64, 64); q.drawImage(im, 0, 0, 64, 64); return true;
  };
})();
