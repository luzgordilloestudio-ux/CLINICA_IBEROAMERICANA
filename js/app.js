
// app.js - manejo front-end demo, usuarios de prueba y navegación
(function(){
  // util storage
  function get(key){ return JSON.parse(localStorage.getItem(key) || 'null'); }
  function set(key,val){ localStorage.setItem(key, JSON.stringify(val)); }

  // Inicializa usuarios demo si no existen
  function ensureDemo(){
    if(!get('users')){
      const users = [
        {nombre:'Paciente Demo', email:'paciente@demo.com', password:'123456', rol:'paciente'},
        {nombre:'Medico Demo', email:'medico@demo.com', password:'123456', rol:'medico'},
        {nombre:'Colaborador Demo', email:'colaborador@demo.com', password:'123456', rol:'colaborador'},
        // superusuario que puede "impersonar" cualquier rol
        {nombre:'Admin Super', email:'admin@demo.com', password:'admin123', rol:'super'}
      ];
      set('users', users);
    }
  }

  // registro
  window.registerUser = function({nombre,email,password,rol}){
    const users = get('users') || [];
    if(users.find(u=>u.email===email)) return {success:false, message:'El correo ya está en uso'};
    users.push({nombre,email,password,rol});
    set('users',users);
    return {success:true};
  };

  // login
  window.loginUser = function({email,password}){
    const users = get('users')||[];
    const u = users.find(x=>x.email===email && x.password===password);
    if(!u) return {success:false, message:'Credenciales inválidas'};
    set('currentUser', u);
    return {success:true, user:u};
  };

  window.logout = function(){
    localStorage.removeItem('currentUser');
    window.location.href='index.html';
  };

  window.getCurrentUser = function(){ return get('currentUser'); };

  // impersonar (sólo super puede)
  window.impersonate = function(role){
    const cur = get('currentUser');
    if(!cur) return {success:false, message:'Debes iniciar sesión'};
    if(cur.rol!=='super') return {success:false, message:'No tienes permiso para impersonar'};
    set('impersonatedRole', role);
    return {success:true};
  };
  window.getEffectiveRole = function(){
    const imp = get('impersonatedRole');
    if(imp) return imp;
    const cur = get('currentUser');
    return cur ? cur.rol : null;
  };
  window.stopImpersonation = function(){ localStorage.removeItem('impersonatedRole'); };

  // citas y autorz
  window.createAppointment = function(obj){
    const arr = get('appointments') || [];
    arr.push(obj);
    set('appointments',arr);
    return {success:true};
  };

  // inicializa
  ensureDemo();

  // expose small helper to show demo alert messages
  window.showToast = function(msg){
    alert(msg);
  };

  // auto fill login form if demo credentials present in URL (conveniencia)
  document.addEventListener('DOMContentLoaded', function(){
    const params = new URLSearchParams(location.search);
    if(params.get('autofill')==='demo'){
      const le = document.querySelector('[name="email"]');
      const lp = document.querySelector('[name="password"]');
      if(le) le.value='paciente@demo.com';
      if(lp) lp.value='123456';
    }
  });

})();
