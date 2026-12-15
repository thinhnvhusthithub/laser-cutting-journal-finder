const $=s=>document.querySelector(s),LS=localStorage;
const J=window.RAW.split('\n').map(l=>{const a=l.split('|');return [a[0],a[1],a[2],a[3],a[4],+a[5]]});
const MODEL={F:'OA miễn phí',S:'Thuê bao (miễn phí)',H:'Hybrid (chọn không OA)',P:'Proceedings',A:'OA có APC'};
// ---------- tabs
const tabs=[['finder','📚 Tìm tạp chí'],['flow','✅ Quy trình A→Z'],['ai','🤖 Gemini AI'],['verify','🔎 Xác minh']];
$('#nav').innerHTML=tabs.map(t=>`<button data-t="${t[0]}">${t[1]}</button>`).join('')+'<a href="guide.html" style="margin-left:auto;padding:8px 14px;font-weight:600">📖 Hướng dẫn chi tiết A→Z</a>';
function go(id){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===id));location.hash=id}
$('#nav').onclick=e=>e.target.dataset.t&&go(e.target.dataset.t);go((location.hash||'#finder').slice(1));
// ---------- finder
let sort=[5,-1],short=new Set(JSON.parse(LS.short||'[]'));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function rows(){const q=$('#q').value.toLowerCase(),m=$('#fModel').value,c=$('#fCat').value,f=+$('#fFit').value||0,sc=$('#fScope').value;
 let r=J.filter(j=>(!q||j.slice(0,3).join(' ').toLowerCase().includes(q))&&(!m||(m==='free'?'SFHP'.includes(j[3]):j[3]===m))&&(!c||j[4]===c)&&j[5]>=f&&(!sc||(sc==='vn')===(j[4]==='V')));
 const [k,d]=sort;r.sort((a,b)=>(a[k]>b[k]?1:a[k]<b[k]?-1:0)*d);return r}
function render(){const r=rows();$('#count').textContent=`${r.length}/${J.length} tạp chí`;$('#nShort').textContent=short.size;
 $('#tb').innerHTML=r.map(j=>{const n=encodeURIComponent(j[0]);return `<tr><td><b>${esc(j[0])}</b></td><td>${esc(j[1])}</td><td>${esc(j[2])}</td><td><span class="tag ${j[3]}">${MODEL[j[3]]}</span></td><td>${'★'.repeat(j[5])}</td>
 <td><a target="_blank" rel="noopener" href="https://www.scimagojr.com/journalsearch.php?q=${n}">SJR</a> · <a target="_blank" rel="noopener" href="https://www.google.com/search?q=${n}+author+guidelines+APC">Guidelines</a> · <a target="_blank" rel="noopener" href="https://www.scopus.com/sources">Scopus</a></td>
 <td><button class="s" data-s="${esc(j[0])}">${short.has(j[0])?'★':'☆'}</button></td></tr>`}).join('')}
['q','fModel','fCat','fFit','fScope'].forEach(i=>$('#'+i).oninput=render);
document.querySelectorAll('th[data-k]').forEach(th=>th.onclick=()=>{const k=+th.dataset.k;sort=[k,sort[0]===k?-sort[1]:1];render()});
$('#tb').onclick=e=>{const n=e.target.dataset.s;if(!n)return;short.has(n)?short.delete(n):short.add(n);LS.short=JSON.stringify([...short]);render()};
$('#short').onclick=()=>{$('#q').value='';$('#fModel').value='';$('#fCat').value='';$('#fFit').value='';$('#fScope').value='';const all=J;$('#tb').innerHTML='';
 const r=all.filter(j=>short.has(j[0]));$('#count').textContent=`Shortlist: ${r.length}`;$('#tb').innerHTML=r.map(j=>`<tr><td><b>${esc(j[0])}</b></td><td>${esc(j[1])}</td><td>${esc(j[2])}</td><td>${MODEL[j[3]]}</td><td>${'★'.repeat(j[5])}</td><td></td><td></td></tr>`).join('')};
$('#csv').onclick=()=>{const t='Journal,Publisher,Country,Fee model,Group,Fit\n'+rows().map(j=>j.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='journals.csv';a.click()};
document.querySelector("#q").value="";render();
// ---------- A-Z flow
const S=[
['A','Assess – xác định novelty','Nêu rõ khoảng trống: ví dụ sai số kích thước ở góc/biên dạng nhỏ, bù nhiệt, tối ưu đa mục tiêu, giám sát in-situ. Bài chỉ lặp lại Taguchi/RSM thường bị từ chối – cần kết quả/ý tưởng mới.'],
['B','Benchmark – khảo sát tài liệu','Tìm trên Scopus: TITLE-ABS-KEY("laser cutting" AND (accuracy OR "dimensional deviation" OR kerf OR "heat affected zone") AND (steel OR aluminium OR titanium)). Lập bảng 30–60 bài gần nhất (2020–nay).'],
['C','Choose – chọn 3 tạp chí mục tiêu','Dùng tab “Tìm tạp chí”: 1 tạp chí tham vọng (Q1/Q2), 1 vừa sức (Q2/Q3), 1 an toàn (Q3/Q4 hoặc Việt Nam). Lọc phí = “không mất phí tác giả”.'],
['D','Data – hoàn thiện dữ liệu thực nghiệm','Mô tả máy (loại laser, bước sóng, M²), vật liệu & độ dày, thông số (P, v, tần số, khí & áp suất, tiêu điểm), đo sai lệch kích thước, kerf, độ nhám Ra, HAZ; lặp lại ≥3 lần, báo độ không đảm bảo đo. Chuẩn bị dữ liệu thô để chia sẻ.'],
['E','Ethics – tác giả & đạo đức','Thống nhất thứ tự tác giả theo CRediT, người liên hệ, cơ quan, nguồn tài trợ, xung đột lợi ích, lời cảm ơn.'],
['F','Format – theo template tạp chí','Tải template + Author Guidelines của tạp chí, theo đúng độ dài, kiểu trích dẫn, đơn vị SI, hình ≥300 dpi.'],
['G','Grammar – hiệu chỉnh ngôn ngữ','Dùng dịch vụ biên tập hoặc người bản ngữ; AI chỉ hỗ trợ và phải khai báo nếu tạp chí yêu cầu.'],
['H','Highlights & Abstract','Abstract ≤250 từ có số liệu định lượng (ví dụ giảm sai lệch X% → Y%). 3–5 highlights ≤85 ký tự (nếu Elsevier). Dùng tab Gemini.'],
['I','Integrity – đạo văn & AI','Kiểm tra similarity (iThenticate/Turnitin) < ~15%, không trùng đoạn từ luận án/bài trước (tự trích dẫn). Kiểm tra tính toàn vẹn hình ảnh.'],
['J','Journal – xác minh tạp chí','Tab “Xác minh”: có trong Scopus Sources & không bị discontinued, quartile SJR, phí APC/page charge, thời gian phản biện, Think.Check.Submit.'],
['K','Keywords','4–6 từ khóa: laser cutting; dimensional accuracy; kerf width; heat-affected zone; process optimization; …'],
['L','Letter – cover letter','Nêu đóng góp, vì sao phù hợp phạm vi tạp chí, không nộp song song, đề xuất phản biện. Dùng Gemini để soạn nháp.'],
['M','Manuscript account','Tạo tài khoản hệ thống nộp bài (Editorial Manager/ScholarOne/OJS), gắn ORCID cho tất cả tác giả.'],
['N','Nominate reviewers','3–5 chuyên gia (không cùng cơ quan/đồng tác giả 3 năm gần đây), kèm email cơ quan.'],
['O','Open access & bản quyền','Chọn đường không APC (thuê bao/hybrid không OA/diamond OA). Đọc license, tránh tự chọn “gold OA” nếu không muốn trả phí.'],
['P','Preprint policy','Kiểm tra Sherpa Romeo: arXiv/ResearchSquare có được phép trước khi nộp không.'],
['Q','Quality check cuối','Hình/bảng đều được trích dẫn trong văn bản; ký hiệu & đơn vị nhất quán; tài liệu tham khảo có DOI; supplementary đầy đủ.'],
['R','Reviewers – chuẩn bị phản hồi','Giữ nguyên tắc: trả lời từng ý, trích đoạn sửa, trang/dòng; lịch sự, có bằng chứng. Dùng Gemini để soạn khung.'],
['S','Submit','Upload file chính (blinded nếu cần), title page, cover letter, hình, supplementary, khai báo. Lưu mã bài (manuscript ID).'],
['T','Track','Theo dõi trạng thái; nếu “Under review” quá 8–10 tuần, gửi email hỏi lịch sự.'],
['U','Update – sửa bài (revision)','Thường hạn 2–4 tuần. Làm bản có đánh dấu thay đổi + bản sạch + response letter.'],
['V','Verify proofs','Kiểm tra bản proof: tên tác giả, cơ quan, công thức, hình; trả đúng hạn.'],
['W','Withdraw/Redirect','Bị từ chối: sửa theo nhận xét rồi nộp tạp chí mục tiêu #2 (đã chuẩn bị ở bước C). Không nộp song song nhiều nơi.'],
['X','eXport – ghi nhận hồ sơ','Thêm vào ORCID, Scopus Author ID, Google Scholar; ghi đúng affiliation để Scopus gộp hồ sơ.'],
['Y','Yield – lan tỏa','Đăng bản chấp nhận (accepted manuscript) lên repository cơ quan nếu chính sách cho phép; chia sẻ trên ResearchGate/LinkedIn.'],
['Z','Zero-in bài tiếp theo','Từ phản biện, xác định hướng tiếp theo (mô hình dự đoán, AI/ML, thép không gỉ/hợp kim nhôm khác…) để lên kế hoạch bài kế tiếp.']];
let done=new Set(JSON.parse(LS.done||'[]'));
function renderFlow(){$('#steps').innerHTML=S.map(s=>`<label class="card step ${done.has(s[0])?'done':''}"><input type="checkbox" data-l="${s[0]}" ${done.has(s[0])?'checked':''}><span class="L">${s[0]}</span><div><h3>${s[1]}</h3><p>${s[2]}</p></div></label>`).join('');
 $('#prog').textContent=`Tiến độ: ${done.size}/26`}
$('#steps').onchange=e=>{const l=e.target.dataset.l;if(!l)return;e.target.checked?done.add(l):done.delete(l);LS.done=JSON.stringify([...done]);renderFlow()};
$('#reset').onclick=()=>{done.clear();LS.done='[]';renderFlow()};renderFlow();
// ---------- Gemini
$('#key').value=LS.gkey||'';$('#saveKey').onclick=()=>{LS.gkey=$('#key').value.trim();alert('Đã lưu khóa trong trình duyệt này.')};
const list=()=>J.filter(j=>'SFHP'.includes(j[3])).map(j=>`${j[0]} [${MODEL[j[3]]}]`).join('; ');
const P={
rank:(t,a)=>`Bạn là chuyên gia xuất bản khoa học. Dựa trên bài báo sau, chọn 10 tạp chí phù hợp nhất TỪ DANH SÁCH cho sẵn, xếp theo khả năng được nhận (cân nhắc phạm vi, tính mới, độ khó). Với mỗi tạp chí: lý do ngắn, rủi ro, loại bài nên nhấn mạnh. KHÔNG bịa quartile/impact factor; nhắc tôi tự xác minh Scopus.\nTITLE: ${t}\nABSTRACT: ${a}\nDANH SÁCH: ${list()}`,
cover:(t,a)=>`Write a concise cover letter (≤250 words, English) for a manuscript titled "${t}". Include: novelty, relevance to the journal scope (leave [JOURNAL] placeholder), originality & no concurrent submission statement, 3 suggested reviewers placeholders. Content:\n${a}`,
abstract:(t,a)=>`Rewrite as a structured abstract ≤250 words (English), then 5 keywords and 3 highlights (≤85 characters each). Use only facts given; mark any missing quantitative result as [ADD DATA].\nTitle: ${t}\n${a}`,
gap:(t,a)=>`Phân tích (tiếng Việt) research gap, novelty, 3 câu hỏi nghiên cứu, và những thí nghiệm/phân tích bổ sung để bài về độ chính xác cắt kim loại bằng laser đạt chuẩn Scopus Q2–Q3. Tiêu đề: ${t}\nNội dung: ${a}`,
reviewer:(t,a)=>`Dưới đây là nhận xét phản biện. Soạn khung thư phản hồi (English): trả lời từng điểm, đề xuất thay đổi cụ thể, lịch sự; đánh dấu [CẦN DỮ LIỆU] khi cần thí nghiệm thêm; không bịa kết quả.\nBài: ${t}\nNhận xét:\n${a}`,
lit:(t)=>`Tạo bộ truy vấn tìm tài liệu cho đề tài "${t}": chuỗi TITLE-ABS-KEY cho Scopus, truy vấn Google Scholar, Lens.org, MDPI/ScienceDirect, kèm từ đồng nghĩa (kerf, dross, HAZ, striation, dimensional deviation, fiber/CO2/Nd:YAG laser, assist gas, focal position, ANN, RSM, Taguchi, in-situ monitoring). Xuất dạng bảng.`,
check:(t,a)=>`Tạo checklist kiểm tra bản thảo trước khi nộp tạp chí kỹ thuật cho bài "${t}": cấu trúc IMRaD, phương pháp thực nghiệm, thống kê/độ không đảm bảo đo, hình/bảng, đạo đức, dữ liệu, tài liệu tham khảo. Đánh giá bản nháp sau và liệt kê điểm yếu:\n${a}`};
$('#run').onclick=async()=>{const k=$('#key').value.trim()||LS.gkey;if(!k)return alert('Nhập Gemini API key');const out=$('#out');out.textContent='Đang xử lý…';
 try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${$('#model').value}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{parts:[{text:P[$('#task').value]($('#title').value,$('#abs').value)}]}]})});
 const j=await r.json();out.textContent=j.error?('Lỗi: '+j.error.message):(j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'Không có kết quả')}catch(e){out.textContent='Lỗi mạng: '+e.message}};
