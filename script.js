// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Article submission form handling
const articleForm = document.getElementById('articleForm');
if (articleForm) {
    articleForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const authorName = document.getElementById('authorName').value;
        const articleTitle = document.getElementById('articleTitle').value;
        const articleContent = document.getElementById('articleContent').value;
        const authorEmail = document.getElementById('authorEmail').value;
        
        // Create new article object
        const newArticle = {
            id: Date.now(),
            author: authorName,
            title: articleTitle,
            content: articleContent,
            email: authorEmail,
            date: new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            }),
            status: 'pending'
        };
        
        // Store article in localStorage
        let articles = JSON.parse(localStorage.getItem('foundationArticles')) || [];
        articles.push(newArticle);
        localStorage.setItem('foundationArticles', JSON.stringify(articles));
        
        // Show success message
        showNotification('Article submitted successfully! It will be reviewed before being published.');
        
        // Reset form
        articleForm.reset();
        
        // Update articles display
        updateArticlesDisplay();
    });
}

// Display articles from localStorage
function updateArticlesDisplay() {
    const articles = JSON.parse(localStorage.getItem('foundationArticles')) || [];
    const articlesList = document.querySelector('.articles-list');
    
    if (articlesList && articles.length > 0) {
        // Clear existing articles (keep the first 3 default ones)
        const defaultArticles = articlesList.querySelectorAll('.article-item');
        if (defaultArticles.length > 3) {
            for (let i = 3; i < defaultArticles.length; i++) {
                defaultArticles[i].remove();
            }
        }
        
        // Add new articles
        articles.slice(-3).reverse().forEach(article => {
            const articleElement = document.createElement('div');
            articleElement.className = 'article-item';
            articleElement.innerHTML = `
                <div class="article-date">${article.date}</div>
                <h4>${article.title}</h4>
                <p>${article.content.substring(0, 100)}...</p>
                <p style="font-size: 0.8rem; color: #6c757d; margin-top: 10px;">By: ${article.author}</p>
            `;
            articlesList.insertBefore(articleElement, articlesList.firstChild);
        });
    }
}

// Notification system
function showNotification(message) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">✓</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #1e4a6d, #2d7a4e);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .notification-icon {
            background: #d4a853;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Header scroll effect
let lastScroll = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    }
    
    lastScroll = currentScroll;
});

// Add loading animation for images
document.addEventListener('DOMContentLoaded', () => {
    // Initialize articles display
    updateArticlesDisplay();
    
    // Add intersection observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all program cards
    document.querySelectorAll('.program-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Observe activity items
    document.querySelectorAll('.activity-item').forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-30px)';
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(item);
    });
});

// Read more functionality
document.querySelectorAll('.read-more').forEach(button => {
    button.addEventListener('click', function() {
        const articleCard = this.closest('.article-card');
        const content = articleCard.querySelector('.article-content p');
        
        if (content.style.display === 'none' || !content.style.maxHeight) {
            content.style.maxHeight = 'none';
            this.textContent = 'Read Less';
        } else {
            content.style.maxHeight = '3em';
            content.style.overflow = 'hidden';
            this.textContent = 'Read More';
        }
    });
});

// Add parallax effect to hero section
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    const scrolled = window.pageYOffset;
    
    if (hero && scrolled < 600) {
        hero.style.backgroundPositionY = scrolled * 0.5 + 'px';
    }
});