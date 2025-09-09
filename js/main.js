// DOM Elements
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const body = document.body;
const lionLogo = document.getElementById('lionLogo');

// Mobile Menu Toggle
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : 'auto';
});

// Close mobile menu when clicking on a nav link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (navLinks.classList.contains('active')) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
});

// Theme Toggle
let isDarkMode = true; // Default to dark mode

// Function to update theme
function updateTheme() {
    if (isDarkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', 'light');
    }
}

// Toggle theme on button click
themeToggle.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    updateTheme();
});

// Check for saved theme preference or system preference
function checkPreferredTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    if (savedTheme === 'light' || (savedTheme === null && !prefersDarkScheme.matches)) {
        isDarkMode = false;
    }
    updateTheme();
}

// Initialize theme
checkPreferredTheme();

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('theme')) { // Only change if user hasn't set a preference
        isDarkMode = e.matches;
        updateTheme();
    }
});

// Lion Head Logo Animation using Canvas
function initLionLogo() {
    if (!lionLogo) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    let width = lionLogo.offsetWidth;
    let height = lionLogo.offsetHeight;
    
    // Set canvas dimensions
    canvas.width = width;
    canvas.height = height;
    lionLogo.appendChild(canvas);

    // Lion head points based on the geometric shape
    const points = [];
    let centerX = width / 2;
    let centerY = height / 2;
    let radius = Math.min(width, height) * 0.45;

    const lionShapeCoords = [
        // Outer Mane
        {x: 0, y: -1},
        {x: 0.38, y: -0.92},
        {x: 0.7, y: -0.7},
        {x: 0.92, y: -0.38},
        {x: 1, y: 0},
        {x: 0.92, y: 0.38},
        {x: 0.7, y: 0.7},
        {x: 0.38, y: 0.92},
        {x: 0, y: 1},
        {x: -0.38, y: 0.92},
        {x: -0.7, y: 0.7},
        {x: -0.92, y: 0.38},
        {x: -1, y: 0},
        {x: -0.92, y: -0.38},
        {x: -0.7, y: -0.7},
        {x: -0.38, y: -0.92},

        // Inner Face
        {x: 0, y: -0.5},
        {x: 0.3, y: -0.4},
        {x: 0.5, y: -0.2},
        {x: 0.6, y: 0.1},
        {x: 0.5, y: 0.4},
        {x: 0.2, y: 0.6},
        {x: 0, y: 0.7},
        {x: -0.2, y: 0.6},
        {x: -0.5, y: 0.4},
        {x: -0.6, y: 0.1},
        {x: -0.5, y: -0.2},
        {x: -0.3, y: -0.4},

        // Nose
        {x: 0, y: 0.2},
        {x: 0.15, y: 0.35},
        {x: -0.15, y: 0.35},
        
        // Eyes (implied, add points around)
        {x: 0.25, y: -0.1},
        {x: -0.25, y: -0.1},
    ];

    lionShapeCoords.forEach(coord => {
        const x = centerX + coord.x * radius;
        const y = centerY + coord.y * radius;

        points.push({
            x,
            y,
            originX: x,
            originY: y,
            vx: 0,
            vy: 0,
            color: getRandomColor()
        });
    });

    // Animation variables
    let mouseX = 0;
    let mouseY = 0;
    let isMouseOver = false;
    const repulsionRadius = 150;
    const repulsionStrength = 0.1;
    const springFactor = 0.1;
    const friction = 0.8;

    // Mouse move event
    lionLogo.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
        isMouseOver = true;
    });

    lionLogo.addEventListener('mouseleave', () => {
        isMouseOver = false;
    });

    // Get random color for points
    function getRandomColor() {
        const colors = ['#FF4D4D', '#6C63FF', '#00BCD4', '#FFD700', '#FF7F50'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // Draw function
    function draw() {
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Update points
        for (let i = 0; i < points.length; i++) {
            const point = points[i];
            
            // Mouse repulsion
            if (isMouseOver) {
                const dx = point.x - mouseX;
                const dy = point.y - mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < repulsionRadius) {
                    const angle = Math.atan2(dy, dx);
                    const force = (1 - distance / repulsionRadius) * repulsionStrength;
                    
                    point.vx += Math.cos(angle) * force * 10;
                    point.vy += Math.sin(angle) * force * 10;
                }
            }
            
            // Spring back to origin
            const dx = point.originX - point.x;
            const dy = point.originY - point.y;
            
            point.vx += dx * springFactor;
            point.vy += dy * springFactor;
            
            // Apply friction
            point.vx *= friction;
            point.vy *= friction;
            
            // Update position
            point.x += point.vx;
            point.y += point.vy;
            
            // Draw connections to nearby points
            for (let j = i + 1; j < points.length; j++) {
                const otherPoint = points[j];
                const dx = point.x - otherPoint.x;
                const dy = point.y - otherPoint.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    const opacity = 1 - distance / 100;
                    // Get line color from CSS variable
                    const lineColor = getComputedStyle(document.documentElement).getPropertyValue('--line-color').trim() || 'rgba(0, 0, 0, 0.3)';
                    // Extract RGB values and apply opacity
                    const rgba = lineColor.includes('rgba') ? 
                        lineColor.replace(/[\d\.]+(?=[\),])/g, (m, i, s) => i === 0 ? '1' : m) : 
                        lineColor.replace(')', `, ${opacity * 0.4})`).replace('rgb', 'rgba');
                    
                    ctx.strokeStyle = rgba;
                    ctx.lineWidth = 1.5; // Slightly thicker lines
                    ctx.beginPath();
                    ctx.moveTo(point.x, point.y);
                    ctx.lineTo(otherPoint.x, otherPoint.y);
                    ctx.stroke();
                }
            }
            
            // Draw point with enhanced glow and size
            const pointSize = 4; // Increased from 3 to 4
            const glowSize = 15; // Increased from 10 to 15
            
            // Draw glow effect
            const gradient = ctx.createRadialGradient(
                point.x, point.y, 0,
                point.x, point.y, glowSize
            );
            gradient.addColorStop(0, point.color);
            gradient.addColorStop(0.7, point.color.replace('1)', '0.3)'));
            gradient.addColorStop(1, 'transparent');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(point.x, point.y, glowSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw main point (slightly larger and bolder)
            ctx.fillStyle = point.color;
            ctx.beginPath();
            ctx.arc(point.x, point.y, pointSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Add inner highlight for depth
            if (pointSize > 2) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.beginPath();
                ctx.arc(
                    point.x - pointSize * 0.3, 
                    point.y - pointSize * 0.3, 
                    pointSize * 0.4, 
                    0, 
                    Math.PI * 2
                );
                ctx.fill();
            }
        }
        
        // Continue animation
        requestAnimationFrame(draw);
    }
    
    // Handle window resize
    function handleResize() {
        width = lionLogo.offsetWidth;
        height = lionLogo.offsetHeight;
        canvas.width = width;
        canvas.height = height;
        
        // Update center and radius
        const newCenterX = width / 2;
        const newCenterY = height / 2;
        const newRadius = Math.min(width, height) * 0.4;
        
        // Update points
        for (let i = 0; i < points.length; i++) {
            const point = points[i];
            const angle = Math.atan2(point.originY - centerY, point.originX - centerX);
            const distance = Math.sqrt(
                Math.pow(point.originX - centerX, 2) + 
                Math.pow(point.originY - centerY, 2)
            );
            
            const ratio = distance / radius;
            const newDistance = newRadius * ratio;
            
            point.originX = newCenterX + Math.cos(angle) * newDistance;
            point.originY = newCenterY + Math.sin(angle) * newDistance;
        }
        
        // Update center and radius for next resize
        centerX = newCenterX;
        centerY = newCenterY;
        radius = newRadius;
    }
    
    // Start animation
    draw();
    
    // Add resize event listener
    window.addEventListener('resize', handleResize);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initLionLogo();
    
    // Add scroll animation to navbar
    let lastScroll = 0;
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            navbar.style.transform = 'translateY(0)';
            navbar.style.boxShadow = 'none';
            return;
        }
        
        if (currentScroll > lastScroll && currentScroll > 100) {
            // Scrolling down
            navbar.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up
            navbar.style.transform = 'translateY(0)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
        }
        
        lastScroll = currentScroll;
    });
    
    // Add scroll reveal animation
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.headline span, .subtext, .client-logos img');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    // Initial check
    animateOnScroll();
    
    // Check on scroll
    window.addEventListener('scroll', animateOnScroll);
});