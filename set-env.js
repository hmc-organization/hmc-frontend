const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const targetPathDev = './src/environments/environment.development.ts';
const targetPathProd = './src/environments/environment.ts';

const backendUrl = '';
const apiUrl = '/api';

const envConfigFile = `
export const environment = {
  production: ${process.env.APP_ENV === 'production' ? 'true' : 'false'},
  baseBackendUrl: '${backendUrl}',
  apiUrl: '${apiUrl}',
  googleClientId: '${process.env.GOOGLE_CLIENT_ID || 'GOOGLE_CLIENT_ID.apps.googleusercontent.com'}',
  cloudinaryUrl: '${process.env.CLOUDINARY_LOGO_URL || 'https://res.cloudinary.com/demo/image/upload/v1/hmc-logo.png'}'
};
`;

fs.writeFile(targetPathDev, envConfigFile, function (err) {
  if (err) {
    console.error(err);
    throw err;
  } else {
    console.log(`✅ environment.development.ts generated`);
  }
});

fs.writeFile(targetPathProd, envConfigFile, function (err) {
  if (err) {
    console.error(err);
    throw err;
  } else {
    console.log(`✅ environment.ts generated`);
  }
});
