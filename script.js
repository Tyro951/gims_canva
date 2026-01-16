const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');

canvas.width = 500;
canvas.height = 500;

let modeGims = false;
let modeWavy = false;
let modeLimited = false;
let transitionValue = 0;

const imgTriste = new Image();
const imgGims = new Image();
const imgSilhouette = new Image();

let imagesChargees = 0;
function imageChargee() {
    imagesChargees++;
    if (imagesChargees === 3) {
        requestAnimationFrame(animer);
    }
}

imgTriste.src = 'assets/jaquette_triste.jpg';
imgTriste.onload = imageChargee;

imgGims.src = 'assets/jaquette_gims.jpg';
imgGims.onload = imageChargee;

imgSilhouette.src = 'assets/jaquette_silouhette.png';
imgSilhouette.onload = imageChargee;

document.getElementById('btn-gims').addEventListener('click', () => {
    modeGims = true;
});

document.getElementById('btn-reset').addEventListener('click', () => {
    modeGims = false;
});

const btnWavy = document.getElementById('btn-wavy');
btnWavy.addEventListener('click', () => {
    modeWavy = !modeWavy;
    btnWavy.innerText = modeWavy ? "Effet : ON" : "Effet : OFF";
});

const btnLimited = document.getElementById('btn-limited');
btnLimited.addEventListener('click', () => {
    modeLimited = !modeLimited;
    btnLimited.innerText = modeLimited ? "Limited Edition : ON" : "Limited Edition : OFF";
});

const stars = [];
const numStars = 60;

for (let i = 0; i < numStars; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        opacity: Math.random(),
        speed: Math.random() * 0.02 + 0.005
    });
}

function drawStars() {
    stars.forEach(star => {
        star.opacity += star.speed;
        if (star.opacity > 1 || star.opacity < 0.2) star.speed *= -1;
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

function dessinerAiles(ctx, x, y, opacite) {
    ctx.save();
    ctx.translate(x, y);
    
    const battement = Math.sin(Date.now() * 0.0015) * 0.05;
    ctx.scale(1 + battement, 1 - (battement/2));

    ctx.strokeStyle = `rgba(0, 255, 255, ${opacite})`;
    ctx.lineWidth = 4;
    ctx.shadowBlur = 30;
    ctx.shadowColor = "cyan";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    [1, -1].forEach(cote => {
        ctx.save();
        ctx.scale(cote, 1);

        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.bezierCurveTo(60, -120, 180, -180, 240, -100);
        ctx.bezierCurveTo(260, -60, 200, 50, 120, 120);
        ctx.bezierCurveTo(80, 150, 20, 100, 0, 80);
        ctx.stroke();
        ctx.restore();
    });

    ctx.restore();
}

function dessinerTitre(style) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    const x = canvas.width / 2;
    const y = canvas.height / 3.5; 

    ctx.font = "900 70px 'Arial Black', sans-serif";
    const texte = "FLÉAU";

    if (style === 'triste') {
        ctx.fillStyle = "rgba(40, 50, 60, 0.9)"; 
        ctx.shadowBlur = 0;
        ctx.fillText(texte, x, y);

    } else if (style === 'gims') {
        let gradient = ctx.createLinearGradient(x - 150, y, x + 150, y);
        gradient.addColorStop(0, "#C81D25");
        gradient.addColorStop(0.5, "#FFFFFF");
        gradient.addColorStop(1, "#087E8B");

        ctx.fillStyle = gradient;
        ctx.shadowColor = "white";
        ctx.shadowBlur = 20;
        
        ctx.fillText(texte, x, y);
        
        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.lineWidth = 1;
        ctx.strokeText(texte, x, y);
    }
    
    ctx.restore();
}

function animer() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (modeGims && transitionValue < 1) {
        transitionValue += 0.02;
        if(transitionValue > 1) transitionValue = 1;
    } 
    else if (!modeGims && transitionValue > 0) {
        transitionValue -= 0.02;
        if(transitionValue < 0) transitionValue = 0;
    }

    ctx.drawImage(imgTriste, 0, 0, canvas.width, canvas.height);
    dessinerTitre('triste');

    if (transitionValue > 0) {
        
        ctx.save();
        ctx.globalAlpha = transitionValue;

        if (modeWavy) {
            const time = Date.now() * 0.003;
            const amplitude = 5; 
            const frequence = 0.01; 
            const epaisseurLigne = 2;
            const ratioY = imgGims.height / canvas.height;
            
            for (let y = 0; y < canvas.height; y += epaisseurLigne) {
                const decalageX = Math.sin(y * frequence + time) * amplitude;
                ctx.drawImage(imgGims, 0, y * ratioY, imgGims.width, epaisseurLigne * ratioY, decalageX, y, canvas.width, epaisseurLigne);
            }
        } else {
            ctx.drawImage(imgGims, 0, 0, canvas.width, canvas.height);
        }

        dessinerTitre('gims');
        drawStars();

        if (modeLimited) {
            dessinerAiles(ctx, canvas.width / 2, canvas.height / 2 + 120, transitionValue);
        }

        ctx.restore();
    }
    
    ctx.drawImage(imgSilhouette, 0, 0, canvas.width, canvas.height);
    requestAnimationFrame(animer);
}