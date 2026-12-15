// ALMSA Tarsheh: create a PDF copy and submit the form to the configured email form backend.
const form=document.getElementById('nominationForm');
form?.addEventListener('submit',async function(e){
 e.preventDefault();
 const status=document.getElementById('status');
 const button=form.querySelector('button[type="submit"],button:not([type])');
 if(!form.reportValidity()) return;
 if(typeof html2pdf==='undefined'){status.textContent='تعذر تحميل أداة إنشاء PDF. تحقق من اتصال الإنترنت ثم أعد المحاولة.';return;}
 button.disabled=true;button.textContent='جارٍ تجهيز ملف PDF وإرسال الطلب…';status.textContent='يرجى الانتظار وعدم إغلاق الصفحة.';
 try{
  const data=new FormData(form); const fields={};
  for(const [k,v] of data.entries()){if(typeof v==='string' && !k.startsWith('_')) fields[k]=v;}
  const wrapper=document.createElement('div');
  wrapper.dir='rtl';wrapper.style.cssText='font-family:Arial,sans-serif;padding:28px;color:#20213d;width:720px;line-height:1.8;background:white';
  wrapper.innerHTML='<h2 style="text-align:center;color:#642bd0">رابطة طلاب كلية الطب والعلوم الصحية – جامعة السلام</h2><h3 style="text-align:center">طلب ترشح للمكتب الرياضي</h3><hr>';
  const labels={full_name:'الاسم الرباعي',student_id:'الرقم الجامعي',phone:'رقم الهاتف',email:'البريد الإلكتروني',program:'البرنامج',level:'المستوى الدراسي',position:'المنصب المراد الترشح له',bio:'نبذة عن المتقدم',manifesto:'البرنامج الانتخابي'};
  for(const [key,label] of Object.entries(labels)){const p=document.createElement('p');const b=document.createElement('strong');b.textContent=label+': ';p.append(b,document.createTextNode(fields[key]||'—'));wrapper.appendChild(p);}
  const stamp=document.createElement('p');stamp.style.cssText='color:#777;font-size:12px';stamp.textContent='تاريخ التقديم: '+new Date().toLocaleString('ar');wrapper.appendChild(stamp);document.body.appendChild(wrapper);
  const blob=await html2pdf().set({margin:10,filename:'ALMSA-Nomination.pdf',image:{type:'jpeg',quality:.96},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}}).from(wrapper).outputPdf('blob');wrapper.remove();
  const file=new File([blob],'ALMSA-Nomination.pdf',{type:'application/pdf'});const dt=new DataTransfer();dt.items.add(file);document.getElementById('pdfAttachment').files=dt.files;
  form.submit();
 }catch(err){console.error(err);status.textContent='تعذر تجهيز الطلب. حاول مرة أخرى.';button.disabled=false;button.textContent='إرسال طلب الترشح';}
});