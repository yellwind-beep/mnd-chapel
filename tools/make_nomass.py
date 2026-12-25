"""'미사곡 없음' 판을 반주판·반주없음판 파일에서 바로 만듭니다 (publish_mass.py 가 자동으로 부름).

  python3 tools/make_nomass.py 반주.pptx 반주.pdf 반주없음.pptx 반주없음.pdf 미사곡없음.pptx 미사곡없음.pdf

반주판을 그대로 두고, 미사곡 악보 페이지(자비송·거룩하시도다·신앙의 신비·주님의 기도·하느님의 어린양)만
반주없음판의 '말로 하는' 페이지로 바꿉니다. 성가 번호와 나머지 페이지는 반주판 그대로입니다.
악보 페이지 = 글자가 제목뿐인 페이지, 말 페이지 = 제목으로 시작하고 두 판에 똑같이 있지는 않은 페이지.
"""
import copy, sys
from pptx import Presentation
from pypdf import PdfReader, PdfWriter

PARTS = ['자비송', '대영광송', '거룩하시도다', '신앙의 신비', '주님의 기도', '하느님의 어린양']
OPTIONAL = {'대영광송'}   # 대영광송이 없는 날(대림·사순 주일)이나 악보가 없는 판이면 건너뜀
R_EMBED = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed'


def slide_text(s):
    return ' '.join(' '.join(sh.text_frame.text.split()) for sh in s.shapes if sh.has_text_frame)


def plan(h_texts, a_texts, h_vis, a_vis):
    """반주판 페이지 순서대로 [('h', i) | ('a', j)] 목록 (숨긴 장은 건드리지 않음)"""
    hset = {h_texts[i] for i in h_vis}
    out = [('h', i) for i in range(len(h_texts))]
    for part in PARTS:
        hs = [i for i in h_vis if h_texts[i] == part]
        as_ = [j for j in a_vis if a_texts[j].startswith(part) and a_texts[j] != part and a_texts[j] not in hset]
        if part in OPTIONAL and not hs: continue
        if not hs or not as_:
            raise SystemExit(f'멈춤: 미사곡없음 판 — "{part}" 페이지를 찾지 못했습니다 (반주판 악보 {len(hs)}쪽, 반주없음판 말 {len(as_)}쪽)')
        at = out.index(('h', hs[0]))
        out = [x for x in out if not (x[0] == 'h' and x[1] in hs)]
        out[at:at] = [('a', j) for j in as_]
        print(f'  미사곡없음: {part} 악보 {len(hs)}쪽 → 말 {len(as_)}쪽')
    return out


def copy_slide(dst_prs, src_slide):
    layout = dst_prs.slide_layouts[6] if len(dst_prs.slide_layouts) > 6 else dst_prs.slide_layouts[-1]
    new = dst_prs.slides.add_slide(layout)
    for ph in list(new.placeholders): ph._element.getparent().remove(ph._element)
    tree = new.shapes._spTree
    for el in src_slide.shapes._spTree.iterchildren():
        if el.tag.endswith('}nvGrpSpPr') or el.tag.endswith('}grpSpPr'): continue
        el2 = copy.deepcopy(el)
        for blip in el2.iter('{http://schemas.openxmlformats.org/drawingml/2006/main}blip'):
            rid = blip.get(R_EMBED)
            if rid:
                img = src_slide.part.related_part(rid)
                _, new_rid = new.part.get_or_add_image_part(__import__('io').BytesIO(img.blob))
                blip.set(R_EMBED, new_rid)
        tree.append(el2)
    bg = src_slide._element.cSld.bg
    if bg is not None: new._element.cSld.insert(0, copy.deepcopy(bg))
    return new


def build(h_pptx, h_pdf, a_pptx, a_pdf, out_pptx, out_pdf):
    H, A = Presentation(h_pptx), Presentation(a_pptx)
    ht, at = [slide_text(s) for s in H.slides], [slide_text(s) for s in A.slides]
    vis = lambda P: [i for i, s in enumerate(P.slides) if s._element.get('show') != '0']
    hv, av = vis(H), vis(A)
    hp, ap = PdfReader(h_pdf), PdfReader(a_pdf)
    if len(hp.pages) != len(hv) or len(ap.pages) != len(av):
        raise SystemExit('멈춤: 미사곡없음 판 — PDF 쪽수와 PPT(보이는 장) 수가 달라 맞출 수 없습니다')
    order = plan(ht, at, hv, av)
    # PDF (보이는 장만)
    pg = {('h', i): hp.pages[n] for n, i in enumerate(hv)}
    pg.update({('a', j): ap.pages[n] for n, j in enumerate(av)})
    w = PdfWriter()
    for x in order:
        if x in pg: w.add_page(pg[x])
    with open(out_pdf, 'wb') as f: w.write(f)
    # PPTX: 반주판에 말 페이지를 붙여 넣고 순서 맞춘 뒤 악보 페이지 지움
    ids = H.slides._sldIdLst
    orig = list(ids)
    added = {}
    for k, j in order:
        if k == 'a' and j not in added:
            copy_slide(H, A.slides[j]); added[j] = list(ids)[-1]
    keep = [orig[i] if k == 'h' else added[i] for k, i in order]
    for el in list(ids):
        if el not in keep:
            H.part.drop_rel(el.rId)
        ids.remove(el)
    for el in keep: ids.append(el)
    H.save(out_pptx)
    return len(w.pages)


if __name__ == '__main__':
    if len(sys.argv) != 7: print(__doc__); sys.exit(1)
    print('미사곡없음 판', build(*sys.argv[1:]), '쪽')
