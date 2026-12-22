//set the url of the server you want to test your code with and start the development server using the following command:
// ng serve --proxy-config ./proxy/proxy.conf.mjs
const environments = {
    'urm08': 'http://il-urm08.corp.exlibrisgroup.com:1801',
    'sqa-eu03': 'https://sqa-eu03.alma.exlibrisgroup.com'
};

export const PROXY_TARGET = environments['sqa-eu03'];
console.log(`[proxy] Active proxy target: ${PROXY_TARGET}`);