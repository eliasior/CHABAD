const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function (file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.jsx')) results.push(file);
        }
    });
    return results;
}

const files = walk(srcDir);
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    if (content.includes("'http://localhost:5000/api")) {
        content = content.replace(/'http:\/\/localhost:5000\/api/g, "'");
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated ${file}`);
    }
    if (content.includes("\`http://localhost:5000/api/")) {
        content = content.replace(/\`http:\/\/localhost:5000\/api\//g, "\`/");
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated ${file}`);
    }
});
console.log('All URLs corrected to use relative paths.');
