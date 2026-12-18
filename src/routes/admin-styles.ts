// Styles carried over from the Spring Admin templates.

export const adminStyle = `*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{font-size:10px}
body{font-family:'Inter','Helvetica Neue',Arial,sans-serif;background:#080808;color:#fafafa;font-size:1.5rem;min-height:100vh;display:flex}

/* Sidebar */
.ad-sidebar{width:260px;min-height:100vh;background:#0a0a12;border-right:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;position:fixed;left:0;top:0;bottom:0;z-index:100}
.ad-sidebar-logo{padding:2.4rem 2rem;border-bottom:1px solid rgba(255,255,255,.08)}
.ad-sidebar-logo a{display:flex;align-items:center;gap:1rem;text-decoration:none;color:#fafafa}
.ad-sidebar-logo img{height:36px}
.ad-sidebar-logo span{font-size:1.8rem;font-weight:700;background:linear-gradient(135deg,#00e5ff,#7b2fff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.ad-nav{flex:1;padding:1.6rem 0;overflow-y:auto}
.ad-nav-label{font-size:1.1rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(250,250,250,.3);padding:.8rem 2rem .4rem;margin-top:.8rem}
.ad-nav a{display:flex;align-items:center;gap:1.2rem;padding:1rem 2rem;color:rgba(250,250,250,.6);text-decoration:none;font-size:1.45rem;transition:all .2s;border-left:3px solid transparent;position:relative}
.ad-nav a:hover{color:#fafafa;background:rgba(255,255,255,.04)}
.ad-nav a.active{color:#00e5ff;background:rgba(0,229,255,.06);border-left-color:#00e5ff}
.ad-nav a .ad-badge{background:#fc5778;color:#fff;border-radius:100px;font-size:1rem;padding:.2rem .6rem;margin-left:auto}
.ad-nav-icon{width:18px;height:18px;flex-shrink:0;opacity:.7}
.ad-nav a.active .ad-nav-icon,.ad-nav a:hover .ad-nav-icon{opacity:1}
.ad-sidebar-footer{padding:1.6rem 2rem;border-top:1px solid rgba(255,255,255,.08)}
.ad-sidebar-footer a{display:flex;align-items:center;gap:1rem;color:rgba(250,250,250,.5);text-decoration:none;font-size:1.3rem;transition:color .2s}
.ad-sidebar-footer a:hover{color:#fc5778}

/* Main */
.ad-main{margin-left:260px;flex:1;display:flex;flex-direction:column;min-height:100vh}
.ad-topbar{background:#0a0a12;border-bottom:1px solid rgba(255,255,255,.08);padding:1.4rem 3rem;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:50}
.ad-topbar-title{font-size:1.8rem;font-weight:600}
.ad-topbar-actions{display:flex;align-items:center;gap:1.2rem}
.ad-topbar-user{font-size:1.3rem;color:rgba(250,250,250,.6)}
.ad-topbar-logout{font-size:1.3rem;color:rgba(252,87,120,.8);text-decoration:none;transition:color .2s}
.ad-topbar-logout:hover{color:#fc5778}
.ad-content{flex:1;padding:3rem;max-width:1400px;width:100%}

/* Cards */
.ad-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:2.4rem;margin-bottom:2.4rem}
.ad-card-title{font-size:1.8rem;font-weight:600;margin-bottom:1.6rem;display:flex;align-items:center;gap:1rem}

/* Stat cards */
.ad-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1.6rem;margin-bottom:2.4rem}
.ad-stat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:2rem;position:relative;overflow:hidden}
.ad-stat::before{content:'';position:absolute;inset:0;background:var(--color,rgba(0,229,255,.05));pointer-events:none}
.ad-stat-val{font-size:3.2rem;font-weight:700;line-height:1;margin-bottom:.4rem;color:var(--accent,#00e5ff)}
.ad-stat-lbl{font-size:1.3rem;color:rgba(250,250,250,.55)}

/* Table */
.ad-table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:1.4rem}
th{text-align:left;padding:.8rem 1.2rem;font-size:1.2rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:rgba(250,250,250,.4);border-bottom:1px solid rgba(255,255,255,.08)}
td{padding:1rem 1.2rem;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:middle}
tr:hover td{background:rgba(255,255,255,.02)}
.ad-badge-status{display:inline-block;padding:.3rem .9rem;border-radius:100px;font-size:1.1rem;font-weight:500}
.ad-badge-new{background:rgba(0,229,255,.15);color:#00e5ff}
.ad-badge-read{background:rgba(250,250,250,.1);color:rgba(250,250,250,.6)}
.ad-badge-replied{background:rgba(0,229,200,.15);color:#00e5c8}
.ad-badge-live{background:rgba(0,229,200,.15);color:#00e5c8}
.ad-badge-draft{background:rgba(250,250,250,.08);color:rgba(250,250,250,.5)}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:.6rem;padding:.7rem 1.6rem;border-radius:8px;font-size:1.3rem;font-weight:500;cursor:pointer;transition:all .2s;border:none;text-decoration:none}
.btn-primary{background:linear-gradient(135deg,#00b4ff,#7b2fff);color:#fff}
.btn-primary:hover{opacity:.88}
.btn-sm{padding:.5rem 1.1rem;font-size:1.2rem}
.btn-danger{background:rgba(252,87,120,.15);color:#fc5778;border:1px solid rgba(252,87,120,.3)}
.btn-danger:hover{background:rgba(252,87,120,.25)}
.btn-edit{background:rgba(0,229,255,.1);color:#00e5ff;border:1px solid rgba(0,229,255,.2)}
.btn-edit:hover{background:rgba(0,229,255,.2)}
.btn-outline{background:transparent;color:rgba(250,250,250,.7);border:1px solid rgba(255,255,255,.15)}
.btn-outline:hover{border-color:rgba(255,255,255,.3);color:#fafafa}

/* Form */
.ad-form{display:grid;gap:1.4rem}
.ad-form-row{display:grid;grid-template-columns:1fr 1fr;gap:1.4rem}
.form-group label{display:block;font-size:1.25rem;color:rgba(250,250,250,.6);margin-bottom:.5rem;letter-spacing:.04em}
.form-group input,.form-group textarea,.form-group select{
  width:100%;padding:1rem 1.2rem;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);
  border-radius:8px;color:#fafafa;font-size:1.4rem;outline:none;font-family:inherit;
  transition:border-color .2s;
}
.form-group input:focus,.form-group textarea:focus,.form-group select:focus{border-color:rgba(0,229,255,.4);background:rgba(0,229,255,.03)}
.form-group textarea{resize:vertical;min-height:100px}
.form-group select option{background:#0a0a12}

/* Flash messages */
.flash-success{background:rgba(0,229,200,.1);border:1px solid rgba(0,229,200,.25);border-radius:8px;padding:1rem 1.6rem;margin-bottom:1.6rem;font-size:1.4rem;color:#00e5c8}
.flash-error{background:rgba(252,87,120,.1);border:1px solid rgba(252,87,120,.25);border-radius:8px;padding:1rem 1.6rem;margin-bottom:1.6rem;font-size:1.4rem;color:#fc5778}

/* Toggle */
.toggle-wrap{display:flex;align-items:center;gap:1rem}
input[type=checkbox]{width:auto;accent-color:#00b4ff}


.ad-main,.ad-form,.ad-grid,.form-group,.ad-card,fieldset{min-width:0}
.ad-content{line-height:1.5;overflow-wrap:anywhere}
.ad-nav{min-height:0}
.ad-nav a{min-height:4.4rem}
.ad-nav a.active,.ad-sidebar-footer a,.ad-content a:not(.btn){color:#65e8ff}
.ad-content pre{white-space:pre-wrap}
.ad-content h3{margin-top:1.2rem}
.ad-content th,.ad-content .form-group label,.ad-content small{color:#c7c9d4}
.ad-content .form-group label{font-size:1.4rem}
.ad-content small{display:block;margin-top:.4rem}
.ad-content td{min-width:9rem}
.ad-content td:first-child{min-width:16rem}
.ad-content td:last-child{min-width:20rem}
.ad-content td form,.ad-confirm{display:inline-block}
.ad-confirm[open]{display:block;border:1px solid #bb5269;border-radius:1rem;padding:1rem}
.ad-confirm summary{list-style:none}
.ad-confirm form p{margin:.8rem 0}
.ad-shortcuts{display:flex;flex-wrap:wrap;gap:.8rem}#ad-editor{scroll-margin-block-start:9rem}
.ad-filters{display:flex;gap:.8rem;flex-wrap:wrap;margin-bottom:1.6rem}
.ad-filters input,.ad-filters select{min-width:0;width:min(100%,30rem);padding:1rem;background:#14141e;color:#fafafa;border:1px solid #494957;border-radius:8px}
fieldset{border:1px solid #363640;padding:1.6rem;border-radius:1.2rem}
legend{color:#65e8ff;font-size:1.6rem;padding:0 .6rem}
legend::first-letter{text-transform:uppercase}
.ad-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,30rem),1fr));gap:1.5rem}
.ad-grid .form-group:has(textarea){grid-column:1/-1}
.ad-preview{max-width:100%;max-height:16rem;margin-top:1rem;object-fit:contain}
.ad-save{position:sticky;bottom:0;padding:1rem;background:#101018;border-top:1px solid #444456;z-index:5}
.ad-form :is(input,select,textarea){font-size:1.6rem;min-height:4.4rem;color-scheme:dark}
.ad-form :is(input,select,textarea):user-invalid{border-color:#fc5778}
.ad-content :is(input,select,textarea,button,a,summary):focus-visible,.ad-sidebar a:focus-visible{outline:2px solid #65e8ff;outline-offset:2px}
.ad-content :is(input,select,textarea,button,a,summary){scroll-margin-block:9rem}
.ad-content .btn{min-height:4.4rem;justify-content:center}
.ad-content .btn-primary{background:linear-gradient(135deg,#1756af,#6337bf)}
.ad-content form[aria-busy] button{pointer-events:none;opacity:.65}
@media(max-width:640px){
  fieldset{padding:1.2rem}
  .ad-topbar-title{font-size:1.6rem}
  .ad-sidebar .ad-nav a{flex-shrink:0}
  .ad-content .ad-table-wrap{max-width:100%}
}
@media(max-width:900px){
  .ad-sidebar{width:220px}
  .ad-main{margin-left:220px}
  .ad-content{padding:2rem 1.6rem}
  .ad-form-row{grid-template-columns:1fr}
}`;

export const loginStyle = `*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;font-family:'Inter','Helvetica Neue',Arial,sans-serif}
body{
  background:#080808;color:#fafafa;
  display:flex;align-items:center;justify-content:center;min-height:100vh;
  background-image:radial-gradient(ellipse 800px 600px at 20% 40%,rgba(123,47,255,.12) 0%,transparent 70%),
    radial-gradient(ellipse 600px 500px at 80% 60%,rgba(0,229,255,.08) 0%,transparent 70%);
}
.login-wrap{width:100%;max-width:420px;padding:2rem}
.login-card{
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);
  border-radius:20px;padding:3rem 2.8rem;
  backdrop-filter:blur(20px);
}
.login-logo{text-align:center;margin-bottom:2.4rem}
.login-logo img{height:48px;margin:0 auto 1rem}
.login-logo h1{font-size:2.2rem;font-weight:700;letter-spacing:.08em;
  background:linear-gradient(135deg,#00e5ff,#7b2fff);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.login-logo p{font-size:1.3rem;color:rgba(250,250,250,.5);margin-top:.4rem}
.form-group{margin-bottom:1.6rem}
label{display:block;font-size:1.3rem;color:rgba(250,250,250,.7);margin-bottom:.6rem;letter-spacing:.04em}
input[type=text],input[type=password]{
  width:100%;padding:1.2rem 1.4rem;
  background:rgba(255,255,255,.06);
  border:1px solid rgba(255,255,255,.12);
  border-radius:10px;color:#fafafa;font-size:1.5rem;
  transition:border-color .2s,background .2s;outline:none;
}
input:focus{border-color:rgba(0,229,255,.5);background:rgba(0,229,255,.04)}
.btn-login{
  width:100%;padding:1.3rem;
  background:linear-gradient(135deg,#00b4ff,#7b2fff);
  border:none;border-radius:10px;color:#fff;font-size:1.5rem;font-weight:600;
  cursor:pointer;letter-spacing:.04em;transition:opacity .2s,transform .2s;
}
.btn-login:hover{opacity:.9;transform:translateY(-2px)}
.error-msg{
  background:rgba(252,87,120,.12);border:1px solid rgba(252,87,120,.3);
  border-radius:8px;padding:1rem 1.4rem;margin-bottom:1.6rem;
  font-size:1.3rem;color:#fc5778;
}
.success-msg{
  background:rgba(0,229,200,.1);border:1px solid rgba(0,229,200,.3);
  border-radius:8px;padding:1rem 1.4rem;margin-bottom:1.6rem;
  font-size:1.3rem;color:#00e5c8;
}
.back-link{text-align:center;margin-top:2rem;font-size:1.3rem}
.back-link a{color:rgba(0,229,255,.7);text-decoration:none}
.back-link a:hover{color:#00e5ff}`;
