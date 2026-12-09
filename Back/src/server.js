const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log(`API Proyecto Crocco corriendo en http://localhost:${env.port}`);
});
