
const WHATSAPP_NUMBER='972594647856';
const SERVICE_PRICES={
  'متابعين إنستغرام':10,
  'متابعين فيسبوك':10,
  'لايكات إنستغرام':5,
  'مشاهدات إنستغرام':4,
};
const serviceUnits={
  'متابعين إنستغرام':'متابع',
  'متابعين فيسبوك':'متابع',
  'لايكات إنستغرام':'لايك',
  'مشاهدات إنستغرام':'مشاهدة',
};
function formatShekel(value){return `${(Math.round(value*100)/100).toLocaleString('en-US',{maximumFractionDigits:2})} ₪`}
function updatePrice(){
  const service=document.querySelector('#waService')?.value||'متابعين إنستغرام';
  const qty=Number(document.querySelector('#waQty')?.value||0);
  const unit=SERVICE_PRICES[service]||10;
  const total=qty>0?(qty/1000)*unit:0;
  const unitEl=document.querySelector('#waUnitPrice');
  const totalEl=document.querySelector('#waTotalPrice');
  if(unitEl) unitEl.textContent=formatShekel(unit);
  if(totalEl) totalEl.textContent=formatShekel(total);
  return {service,qty,unit,total};
}
document.querySelectorAll('.order-btn').forEach(btn=>{
  btn.addEventListener('click',()=>localStorage.setItem('selectedService',btn.dataset.service||''));
});
const serviceSelect=document.querySelector('#waService');
if(serviceSelect){
  const saved=localStorage.getItem('selectedService');
  if(saved){[...serviceSelect.options].forEach(opt=>{if(opt.textContent.trim()===saved.trim()) opt.selected=true})}
  serviceSelect.addEventListener('change',updatePrice);
}
document.querySelector('#waQty')?.addEventListener('input',updatePrice);
updatePrice();
document.querySelector('#waForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const {service,qty,unit,total}=updatePrice();
  const link=document.querySelector('#waLink')?.value.trim()||'لم يتم إدخال رابط';
  const payment=document.querySelector('input[name="paymentMethod"]:checked')?.value||'غير محددة';
  const message=`السلام عليكم، أريد طلب خدمة من موقع إبداع ميديا%0Aالخدمة: ${encodeURIComponent(service)}%0Aالرابط: ${encodeURIComponent(link)}%0Aالكمية: ${encodeURIComponent(qty||'غير محددة')}%0Aالسعر لكل 1000: ${encodeURIComponent(formatShekel(unit))}%0Aالإجمالي التقريبي: ${encodeURIComponent(formatShekel(total))}%0Aطريقة الدفع المختارة: ${encodeURIComponent(payment)}%0Aأرجو تأكيد الطلب وتفاصيل التحويل.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,'_blank');
});
const reveals=document.querySelectorAll('.reveal');
const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('visible')}),{threshold:.12});
reveals.forEach(el=>io.observe(el));

// Homepage reviews carousel
(function(){
  const cards = Array.from(document.querySelectorAll('.reviews-carousel .review-card'));
  const dots = Array.from(document.querySelectorAll('.reviews-dots button'));
  if (!cards.length) return;
  let index = 0;
  function showReview(nextIndex){
    index = (nextIndex + cards.length) % cards.length;
    cards.forEach((card,i)=>card.classList.toggle('active', i === index));
    dots.forEach((dot,i)=>dot.classList.toggle('active', i === index));
  }
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>showReview(i)));
  setInterval(()=>showReview(index + 1), 4200);
})();


// Animated counters on home page
(function(){
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;
  const formatCounter = (value, format, prefix='') => {
    let display = String(value);
    if (format === 'compact') {
      if (value >= 1000) display = (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'K';
    } else {
      display = Math.round(value).toLocaleString('en-US');
    }
    return `${prefix}${display}`;
  };
  const runCounter = (counter) => {
    if (counter.dataset.done === '1') return;
    counter.dataset.done = '1';
    const target = Number(counter.dataset.target || 0);
    const prefix = counter.dataset.prefix || '';
    const format = counter.dataset.format || '';
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      counter.textContent = formatCounter(current, format, prefix);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        counter.textContent = formatCounter(target, format, prefix);
        counter.classList.add('counted');
      }
    };
    requestAnimationFrame(step);
  };
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(counter => statsObserver.observe(counter));
})();
