// Элементы DOM
const screen0 = document.getElementById('screen0');
const screen1 = document.getElementById('screen1');
const screen2 = document.getElementById('screen2');
const screen3 = document.getElementById('screen3');
const startBtn = document.getElementById('startBtn');
const continueBtn = document.getElementById('continueBtn');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const heartsCanvas = document.getElementById('heartsCanvas');
const backgroundHearts = document.getElementById('backgroundHearts');

// Настройка canvas для сердечек
const ctx = heartsCanvas.getContext('2d');
heartsCanvas.width = window.innerWidth;
heartsCanvas.height = window.innerHeight;

// Массив для хранения сердечек
let hearts = [];

// Класс для сердечка
class Heart {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 15 + 10;
        this.speedY = Math.random() * 3 + 2;
        this.speedX = (Math.random() - 0.5) * 2;
        this.opacity = 1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    }

    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.opacity -= 0.01;
        this.rotation += this.rotationSpeed;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = '#ff9ec8';
        ctx.strokeStyle = '#ff7eb3';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        
        // Рисуем сердечко (классическая форма)
        const scale = this.size / 24;
        const topX = 0;
        const topY = -5 * scale;
        
        // Левая верхняя часть (полукруг)
        ctx.moveTo(topX, topY);
        ctx.bezierCurveTo(
            -10 * scale, topY,
            -10 * scale, -10 * scale,
            -5 * scale, -10 * scale
        );
        ctx.bezierCurveTo(
            -2 * scale, -10 * scale,
            0, -8 * scale,
            0, -5 * scale
        );
        
        // Правая верхняя часть (полукруг)
        ctx.bezierCurveTo(
            0, -8 * scale,
            2 * scale, -10 * scale,
            5 * scale, -10 * scale
        );
        ctx.bezierCurveTo(
            10 * scale, -10 * scale,
            10 * scale, topY,
            topX, topY
        );
        
        // Нижняя часть (V-образная)
        ctx.lineTo(0, 10 * scale);
        ctx.lineTo(-7 * scale, 7 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        ctx.restore();
    }

    isOffScreen() {
        return this.y < -this.size || this.opacity <= 0;
    }
}

// Функция создания сердечек
function createHeart(x, y) {
    hearts.push(new Heart(x, y));
}

// Анимация сердечек
function animateHearts() {
    ctx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);
    
    // Обновляем и рисуем существующие сердечки
    for (let i = hearts.length - 1; i >= 0; i--) {
        hearts[i].update();
        hearts[i].draw();
        
        if (hearts[i].isOffScreen()) {
            hearts.splice(i, 1);
        }
    }
    
    // Продолжаем анимацию, если есть сердечки
    if (hearts.length > 0) {
        requestAnimationFrame(animateHearts);
    }
}

// Функция запуска анимации сердечек
function startHeartsAnimation() {
    const centerX = heartsCanvas.width / 2;
    const centerY = heartsCanvas.height / 2;
    
    // Создаём начальные сердечки
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            createHeart(
                centerX + (Math.random() - 0.5) * 100,
                centerY + (Math.random() - 0.5) * 100
            );
        }, i * 100);
    }
    
    // Продолжаем создавать сердечки периодически
    const heartInterval = setInterval(() => {
        if (hearts.length < 30) {
            createHeart(
                centerX + (Math.random() - 0.5) * 200,
                centerY + (Math.random() - 0.5) * 200
            );
        }
    }, 300);
    
    // Запускаем анимацию
    animateHearts();
    
    // Останавливаем создание новых сердечек через 10 секунд
    setTimeout(() => {
        clearInterval(heartInterval);
    }, 10000);
}

// Переходы обрабатываются через blurTransition ниже

// Обработка ответа "Да"
function handleYes() {
    // Используем blur переход
    blurTransition(screen2, screen3);
    
    // Запускаем анимацию сердечек
    setTimeout(() => {
        startHeartsAnimation();
    }, 600);
}

yesBtn.addEventListener('click', handleYes);

// Логика убегающей кнопки "Нет"
let currentOffsetX = 0;
let currentOffsetY = 0;
let isAnimating = false;
window.mouseX = 0;
window.mouseY = 0;

// Обновление позиции кнопки "Нет" при появлении экрана
function setupNoButton() {
    if (screen2.classList.contains('active')) {
        // Сбрасываем transform кнопки
        currentOffsetX = 0;
        currentOffsetY = 0;
        noBtn.style.transform = '';
        noBtn.style.transition = '';
    }
}

// Инициализация при появлении экрана screen2 (будет вызвана после перехода)

function updateNoButtonPosition() {
    if (!screen2.classList.contains('active')) {
        isAnimating = false;
        return;
    }
    
    const mouseX = window.mouseX || 0;
    const mouseY = window.mouseY || 0;
    
    // Получаем позицию кнопки без учета transform
    noBtn.style.transform = 'translate(0, 0)';
    const btnRect = noBtn.getBoundingClientRect();
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;
    
    // Вычисляем расстояние от курсора до центра кнопки
    const dx = mouseX - btnCenterX;
    const dy = mouseY - btnCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Если курсор близко (менее 100px), кнопка убегает
    const escapeDistance = 100;
    if (distance < escapeDistance && distance > 0) {
        // Вычисляем направление убегания
        const angle = Math.atan2(dy, dx);
        const escapeForce = (escapeDistance - distance) / escapeDistance;
        
        // Вычисляем новое смещение (более агрессивное)
        const moveSpeed = escapeForce * 8;
        currentOffsetX -= Math.cos(angle) * moveSpeed;
        currentOffsetY -= Math.sin(angle) * moveSpeed;
        
        // Ограничиваем максимальное смещение
        const maxOffset = 300;
        currentOffsetX = Math.max(-maxOffset, Math.min(maxOffset, currentOffsetX));
        currentOffsetY = Math.max(-maxOffset, Math.min(maxOffset, currentOffsetY));
    } else {
        // Если курсор далеко, постепенно возвращаем кнопку на место
        currentOffsetX *= 0.92;
        currentOffsetY *= 0.92;
        
        if (Math.abs(currentOffsetX) < 1 && Math.abs(currentOffsetY) < 1) {
            currentOffsetX = 0;
            currentOffsetY = 0;
        }
    }
    
    // Применяем смещение
    noBtn.style.transform = `translate(${currentOffsetX}px, ${currentOffsetY}px)`;
    noBtn.style.transition = 'transform 0.1s ease-out';
    
    // Продолжаем анимацию
    if (screen2.classList.contains('active')) {
        requestAnimationFrame(updateNoButtonPosition);
    } else {
        isAnimating = false;
    }
}

function handleMouseMove(e) {
    window.mouseX = e.clientX;
    window.mouseY = e.clientY;
    
    if (!isAnimating && screen2.classList.contains('active')) {
        isAnimating = true;
        updateNoButtonPosition();
    }
}

document.addEventListener('mousemove', handleMouseMove);

// Для мобильных устройств (touch события)
document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        const touch = e.touches[0];
        handleMouseMove({
            clientX: touch.clientX,
            clientY: touch.clientY
        });
    }
}, { passive: true });

// Создание пиксельных сердечек на canvas
let bgCanvas, bgCtx;
function initBackgroundCanvas() {
    bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'backgroundHeartsCanvas';
    bgCanvas.style.position = 'fixed';
    bgCanvas.style.top = '0';
    bgCanvas.style.left = '0';
    bgCanvas.style.width = '100%';
    bgCanvas.style.height = '100%';
    bgCanvas.style.pointerEvents = 'none';
    bgCanvas.style.zIndex = '0';
    bgCanvas.style.imageRendering = 'pixelated';
    document.body.appendChild(bgCanvas);
    
    bgCtx = bgCanvas.getContext('2d');
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBackgroundCanvas);
} else {
    initBackgroundCanvas();
}

// Пиксельное сердечко (8x8 пикселей)
const pixelHeart = [
    [0, 1, 1, 0, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

class PixelHeart {
    constructor() {
        if (!bgCanvas) return;
        this.x = Math.random() * bgCanvas.width;
        this.y = bgCanvas.height + 20;
        this.size = 10 + Math.random() * 14;
        this.speed = 0.8 + Math.random() * 1.2;
        this.opacity = 0.5 + Math.random() * 0.4;
        this.hue = 320 + Math.random() * 20; // Розовый оттенок
    }
    
    update() {
        this.y -= this.speed;
        this.x += (Math.random() - 0.5) * 0.5;
    }
    
    draw() {
        if (!bgCtx || !bgCanvas || this.y < -this.size * 8) return;
        
        bgCtx.save();
        bgCtx.globalAlpha = this.opacity;
        const color = `hsl(${this.hue}, 75%, 70%)`;
        bgCtx.fillStyle = color;
        
        const pixelSize = this.size;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (pixelHeart[row][col] === 1) {
                    bgCtx.fillRect(
                        this.x + col * pixelSize,
                        this.y + row * pixelSize,
                        pixelSize,
                        pixelSize
                    );
                }
            }
        }
        bgCtx.restore();
    }
    
    isOffScreen() {
        return !bgCanvas || this.y < -this.size * 8;
    }
}

let pixelHearts = [];

function createBackgroundHeart() {
    if (!bgCanvas || !bgCtx) return;
    pixelHearts.push(new PixelHeart());
}

function animatePixelHearts() {
    if (!bgCanvas || !bgCtx) {
        requestAnimationFrame(animatePixelHearts);
        return;
    }
    
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    
    // Обновляем и рисуем существующие сердечки
    for (let i = pixelHearts.length - 1; i >= 0; i--) {
        pixelHearts[i].update();
        pixelHearts[i].draw();
        
        if (pixelHearts[i].isOffScreen()) {
            pixelHearts.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animatePixelHearts);
}

// Запускаем анимацию пиксельных сердечек после инициализации canvas
function startPixelHeartsAnimation() {
    if (bgCanvas && bgCtx) {
        animatePixelHearts();
    } else {
        setTimeout(startPixelHeartsAnimation, 100);
    }
}

// Запуск создания фоновых сердечек
function startBackgroundHearts() {
    startPixelHeartsAnimation();
    
    // Создаем начальные сердечки
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            createBackgroundHeart();
        }, i * 1000);
    }
    
    // Продолжаем создавать новые сердечки периодически
    setInterval(() => {
        createBackgroundHeart();
    }, 2000);
}

// Запускаем фоновые сердечки при загрузке страницы
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startBackgroundHearts);
} else {
    setTimeout(startBackgroundHearts, 100);
}

// Обработка изменения размера окна
window.addEventListener('resize', () => {
    if (screen2.classList.contains('active')) {
        setupNoButton();
    }
    heartsCanvas.width = window.innerWidth;
    heartsCanvas.height = window.innerHeight;
    if (bgCanvas) {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
    }
});

// ========== ЭФФЕКТЫ ==========

// 2. Плавающие мягкие частицы
function createFloatingParticle() {
    const particle = document.createElement('div');
    particle.className = 'floating-particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 5 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    document.body.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, 25000);
}

// Запуск плавающих частиц
function startFloatingParticles() {
    // Создаём начальные частицы
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            createFloatingParticle();
        }, i * 500);
    }
    
    // Продолжаем создавать частицы
    setInterval(() => {
        if (Math.random() > 0.7) {
            createFloatingParticle();
        }
    }, 2000);
}

// 5. Гигантское сердце после "Да"
function showGiantHeart() {
    const heart = document.createElement('div');
    heart.className = 'giant-heart';
    heart.innerHTML = '❤️';
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 2000);
}

// 6. 3D эффект наклона кнопки "Да"
let mouseX = 0;
let mouseY = 0;

yesBtn.addEventListener('mousemove', (e) => {
    const rect = yesBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    mouseX = (e.clientX - centerX) / (rect.width / 2);
    mouseY = (e.clientY - centerY) / (rect.height / 2);
    
    const rotateX = mouseY * -10;
    const rotateY = mouseX * 10;
    
    yesBtn.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px) scale(1.08)`;
});

yesBtn.addEventListener('mouseleave', () => {
    yesBtn.style.transform = '';
});

// 7. Анимация печатающегося текста
let hasTyped = false;
let hasTypedScreen1 = false;

function typeWriter(element, text, speed = 50) {
    return new Promise((resolve) => {
        let i = 0;
        element.textContent = '';
        element.classList.add('typing');
        
        function type() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                element.classList.remove('typing');
                element.classList.add('completed');
                resolve();
            }
        }
        
        type();
    });
}

// Функция для печатания всех строк на screen1
function typeAllLines() {
    if (hasTypedScreen1) return;
    hasTypedScreen1 = true;
    
    const lines = document.querySelectorAll('#screen1 .typewriter-line');
    let currentIndex = 0;
    
    function typeNextLine() {
        if (currentIndex < lines.length) {
            const line = lines[currentIndex];
            const text = line.getAttribute('data-text');
            line.style.opacity = '1';
            
            typeWriter(line, text, 40).then(() => {
                currentIndex++;
                setTimeout(typeNextLine, 300); // Небольшая пауза между строками
            });
        }
    }
    
    // Начинаем печатать через небольшую задержку после появления экрана
    setTimeout(typeNextLine, 500);
}

// 8. Переход между экранами через размытие
function blurTransition(fromScreen, toScreen) {
    fromScreen.classList.add('blur-out');
    fromScreen.classList.remove('active');
    
    setTimeout(() => {
        fromScreen.style.display = 'none';
        toScreen.style.display = 'block';
        toScreen.classList.add('blur-in');
        toScreen.classList.add('active');
        
        setTimeout(() => {
            toScreen.classList.remove('blur-in');
        }, 600);
    }, 300);
}

// Переходы между экранами (уже определены выше, но используем blur)
// Переход от нулевого экрана к первому
startBtn.addEventListener('click', () => {
    blurTransition(screen0, screen1);
    
    // Запускаем печатание текста после перехода
    setTimeout(() => {
        if (screen1.classList.contains('active')) {
            typeAllLines();
        }
    }, 600);
});

// Переход от первого экрана ко второму
continueBtn.addEventListener('click', () => {
    blurTransition(screen1, screen2);
    
    // Инициализация кнопки "Нет" после перехода
    setTimeout(() => {
        if (screen2.classList.contains('active')) {
            setupNoButton();
            // Запускаем анимацию убегания
            if (!isAnimating) {
                isAnimating = true;
                updateNoButtonPosition();
            }
            
            // Запускаем анимацию печатающегося текста
            const questionText = document.querySelector('.question-text');
            if (questionText && !hasTyped) {
                const originalText = questionText.textContent;
                hasTyped = true;
                typeWriter(questionText, originalText, 80);
            }
        }
    }, 600);
});

// 9. Милые фразы, появляющиеся случайно
const sweetPhrases = [
    'ты мне очень нравишься…',
    'мне с тобой хорошо…',
    'ты особенная',
    'ты делаешь меня счастливым',
    'я думаю о тебе',
    'ты прекрасна'
];

function showRandomPhrase() {
    const phrase = document.createElement('div');
    phrase.className = 'floating-phrase';
    phrase.textContent = sweetPhrases[Math.floor(Math.random() * sweetPhrases.length)];
    phrase.style.left = (10 + Math.random() * 80) + '%';
    phrase.style.top = (20 + Math.random() * 60) + '%';
    document.body.appendChild(phrase);
    
    setTimeout(() => {
        phrase.remove();
    }, 4000);
}

// Запуск случайных фраз
function startRandomPhrases() {
    setInterval(() => {
        if (Math.random() > 0.5) {
            showRandomPhrase();
        }
    }, 6000);
}

// 11. Мини-сердечки из курсора
let lastHeartTime = 0;
document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastHeartTime > 150) { // Ограничение частоты
        const heart = document.createElement('div');
        heart.className = 'cursor-heart';
        heart.innerHTML = '❤';
        heart.style.left = e.clientX + 'px';
        heart.style.top = e.clientY + 'px';
        document.body.appendChild(heart);
        
        setTimeout(() => {
            heart.remove();
        }, 1000);
        
        lastHeartTime = now;
    }
});


// handleYes уже обновлена выше с гигантским сердцем

// Запуск всех эффектов при загрузке
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        startFloatingParticles();
        startRandomPhrases();
    });
} else {
    startFloatingParticles();
    startRandomPhrases();
}

