const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const targetPath = './src/environments/environment.development.ts';
const envConfigFile = `
export const environment = {
  production: false,
  baseBackendUrl: '${process.env.baseBackendUrl || 'http://localhost:8080'}',
  apiUrl: '${process.env.API_URL || 'http://localhost:8080/api'}',
  googleClientId: '${process.env.GOOGLE_CLIENT_ID || 'GOOGLE_CLIENT_ID.apps.googleusercontent.com'}',
  cloudinaryUrl: '${process.env.CLOUDINARY_LOGO_URL || 'https://res.cloudinary.com/demo/image/upload/v1/hmc-logo.png'}'
};
`;

fs.writeFile(targetPath, envConfigFile, function (err) {
  if (err) {
    console.error(err);
    throw err;
  } else {
    console.log(`Angular environment.ts generated correctly at ${targetPath} \n`);
  }
});
