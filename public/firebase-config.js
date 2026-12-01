// =====================================================================
//  CONFIGURAÇÃO DO PAINEL — edite só este arquivo (e o firestore.rules)
// =====================================================================

// 1) Cole aqui a configuração do app da Web do seu projeto Firebase.
//    Firebase Console → ⚙ Configurações do projeto → Seus apps → app da Web → "Configuração do SDK".
//    (Esses dados não são senha: podem ficar no GitHub. Quem protege o banco são as regras.)
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCsFT-iRaAjoZOs2pFWItqffuKllHLm_ps",
  authDomain: "uset-producao-cv.firebaseapp.com",
  projectId: "uset-producao-cv",
  storageBucket: "uset-producao-cv.firebasestorage.app",
  messagingSenderId: "806117822848",
  appId: "1:806117822848:web:56d7f9fda5066f6732f165"
};

// 2) E-mails dos administradores (você e seu chefe).
//    Precisam ser os MESMOS que estão no arquivo firestore.rules.
window.ADMIN_EMAILS = [
  "larissa_fcncavalcante@hotmail.com",
  "vinicius.santos.dgn@gmail.com"
];
