const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const targetPathDev = './src/environments/environment.development.ts';
const targetPathProd = './src/environments/environment.ts';

const backendUrl = process.env.BACKEND_URL || 'http://localhost:8080';
const apiUrl = `${backendUrl}/api`;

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
    console.log(`✅ Angular environment.development.ts generated correctly at ${targetPathDev}`);
  }
});

fs.writeFile(targetPathProd, envConfigFile, function (err) {
  if (err) {
    console.error(err);
    throw err;
  } else {
    console.log(`✅ Angular environment.ts generated correctly at ${targetPathProd} \n`);
  }
});
