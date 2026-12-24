/* Portal CIJ 2.0 — configuração pública.
 *
 * O portal funciona em dois modos:
 *  - "demo": dados de exemplo salvos no próprio navegador (nada é enviado).
 *  - "live": conectado ao Firebase do projeto (usa as mesmas coleções do portal antigo,
 *            em artifacts/plataforma-cij/public/data/<coleção>).
 *
 * Para ligar no Firebase, cole o objeto de configuração do seu app web
 * (Firebase Console → Configurações do projeto → Seus apps → SDK) no campo abaixo
 * OU use a tela "Configurar conexão" dentro do portal — ela faz o mesmo sem editar arquivos.
 */
window.CIJ_CONFIG = {
  firebase: {
    apiKey: "",                       /* preencha aqui ou pela tela de configuração */
    authDomain: "plataforma-cij.firebaseapp.com",
    projectId: "plataforma-cij",
    storageBucket: "plataforma-cij.firebasestorage.app",
    messagingSenderId: "949985395100",
    appId: "1:949985395100:web:cf881e0c91c63175228859"
  },
  firebaseVersion: "11.6.1",
  dataBase: ["artifacts", "plataforma-cij", "public", "data"]
};

