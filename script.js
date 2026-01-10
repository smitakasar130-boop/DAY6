(() => {
  const API = 'https://fakestoreapi.com/products';
  let products = [];
  const grid = document.getElementById('product-grid');
  const search = document.getElementById('search');
  const categorySelect = document.getElementById('categorySelect');
  const sortSelect = document.getElementById('sortSelect');
  const modal = document.getElementById('modal');
  const closeModal = document.getElementById('closeModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');

  async function init(){
    const res = await fetch(API);
    products = await res.json();
    populateCategories(products);
    renderProducts(products);
    bindEvents();
  }

  function populateCategories(items){
    const cats = ['all', ...Array.from(new Set(items.map(p=>p.category)))];
    categorySelect.innerHTML = cats.map(c=>`<option value="${c}">${c}</option>`).join('');
  }

  function renderProducts(items){
    grid.innerHTML = items.map(p => `
      <article class="card" data-id="${p.id}">
        <img src="${p.image}" alt="${escapeHtml(p.title)}" />
        <div class="meta">
          <div class="title">${escapeHtml(p.title)}</div>
          <div class="cat">${escapeHtml(p.category)}</div>
          <div class="price">$${p.price.toFixed(2)}</div>
        </div>
      </article>
    `).join('');
  }

  function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function bindEvents(){
    search.addEventListener('input', applyFilters);
    categorySelect.addEventListener('change', applyFilters);
    sortSelect.addEventListener('change', applyFilters);

    grid.addEventListener('click', e=>{
      const card = e.target.closest('.card');
      if(!card) return;
      const id = card.dataset.id;
      const p = products.find(x=>String(x.id)===String(id));
      if(p) openModal(p);
    });

    closeModal.addEventListener('click', ()=>close());
    modal.addEventListener('click', e => { if(e.target === modal) close(); });

    // simple mobile menu toggle
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.querySelector('.nav-links');
    if(menuBtn){
      menuBtn.addEventListener('click', ()=> navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex');
    }
  }

  function applyFilters(){
    const q = search.value.trim().toLowerCase();
    const cat = categorySelect.value;
    const sort = sortSelect.value;
    let out = products.filter(p => {
      const matchesQ = q === '' || (p.title + ' ' + p.description).toLowerCase().includes(q);
      const matchesCat = cat === 'all' || p.category === cat;
      return matchesQ && matchesCat;
    });
    if(sort === 'price-asc') out = out.slice().sort((a,b)=>a.price-b.price);
    if(sort === 'price-desc') out = out.slice().sort((a,b)=>b.price-a.price);
    renderProducts(out);
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function openModal(p){
    modalImg.src = p.image;
    modalTitle.textContent = p.title;
    modalDesc.textContent = p.description;
    modalPrice.textContent = `$${p.price.toFixed(2)}`;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden','false');
  }

  function close(){
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden','true');
  }

  // init
  init().catch(err => {
    grid.innerHTML = '<p style="padding:20px;color:#b00">Failed to load products.</p>';
    console.error(err);
  });
})();
