import { supabase, uploadArticleImage } from './supabase-client.js';

// Generate unique ID
function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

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
    articleForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = articleForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        try {
            // Get form values
            const authorName = document.getElementById('authorName').value.trim();
            const articleTitle = document.getElementById('articleTitle').value.trim();
            const articleContent = document.getElementById('articleContent').value.trim();
            const authorEmail = document.getElementById('authorEmail').value.trim();
            const articleCategory = document.getElementById('articleCategory').value;
            const articleImage = document.getElementById('articleImage').files[0];

            // Validation
            if (articleContent.length < 100) {
                showSubmissionMessage('Article content must be at least 100 characters.', 'error');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                return;
            }

            // Upload image if provided
            let imageUrl = null;
            const articleId = generateUniqueId();

            if (articleImage) {
                // Validate file type
                const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
                if (!allowedTypes.includes(articleImage.type)) {
                    showSubmissionMessage('Only JPG and PNG images are allowed.', 'error');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    return;
                }

                // Validate file size (5MB max)
                const maxSize = 5 * 1024 * 1024; // 5MB
                if (articleImage.size > maxSize) {
                    showSubmissionMessage('Image size must be less than 5MB.', 'error');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    return;
                }

                imageUrl = await uploadArticleImage(articleImage, articleId);
            }

            // Insert article into Supabase
            console.log('Submitting article to Supabase...');
            const { error } = await supabase
    .from('articles')
    .insert([{
        id: articleId,
        title: articleTitle,
        content: articleContent,
        author_name: authorName,
        author_email: authorEmail,
        category: articleCategory,
        status: 'pending',
        featured: false,
        image_url: imageUrl
    }]);

if (error) {
    console.error('Supabase error:', error);
    showSubmissionMessage(`Error: ${error.message || 'Failed to submit article'}`, 'error');
    return;
}

console.log('Article submitted successfully');

            // Show success message
            showSubmissionMessage('Article submitted successfully! It will be reviewed by our team before publication.', 'success');

            // Reset form
            articleForm.reset();

            // Update articles display
            updateFeaturedArticles();
        } catch (error) {
            console.error('Error submitting article:', error);
            showSubmissionMessage(`Error: ${error.message || 'Failed to submit article. Please try again.'}`, 'error');
        } finally {
        }
    });
}

// Show submission message in the form
function showSubmissionMessage(message, type) {
    const messageDiv = document.getElementById('submissionMessage');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = 'submission-message ' + type;
        setTimeout(() => {
            messageDiv.className = 'submission-message';
        }, 5000);
    }
}

// Display featured articles on main page
async function updateFeaturedArticles() {
    const articlesList = document.getElementById('featuredArticlesList');

    if (!articlesList) return;

    try {
        // Fetch featured articles from Supabase, ordered by display_order
        const { data: articles, error } = await supabase
            .from('articles')
            .select('*')
            .eq('status', 'approved')
            .eq('featured', true)
            .order('display_order', { ascending: true })
            .limit(4);

        if (error) throw error;

        // Clear existing articles
        articlesList.innerHTML = '';

        if (!articles || articles.length === 0) {
            articlesList.innerHTML = '<p style="color: var(--text-light); text-align: center; padding: 40px;">No featured articles yet. Check back soon!</p>';
            return;
        }

        // Add featured articles
        articles.forEach((article, index) => {
            const date = new Date(article.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const isFirst = index === 0;
            const hasImage = article.image_url;

            const articleElement = document.createElement('div');
            articleElement.className = 'article-item' + (isFirst ? ' first-featured' : '');

            let imageHtml = '';
            if (hasImage && isFirst) {
                imageHtml = `
                    <div class="article-item-image">
                        <img src="${article.image_url}" alt="${escapeHtml(article.title)}">
                    </div>
                `;
            }

            articleElement.innerHTML = `
                ${imageHtml}
                <div class="article-item-content">
                    <div class="article-date">${date}</div>
                    <h4>${escapeHtml(article.title)}</h4>
                    <p>${escapeHtml(article.content.substring(0, 120))}...</p>
                    <p style="font-size: 0.8rem; color: #6c757d; margin-top: 10px;">By: ${escapeHtml(article.author_name)}</p>
                </div>
            `;
            articlesList.appendChild(articleElement);
        });
    } catch (error) {
        console.error('Error fetching featured articles:', error);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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
    // Initialize featured articles display
    updateFeaturedArticles();

    // View all articles button
    const viewAllBtn = document.getElementById('viewAllArticlesBtn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', showAllArticlesModal);
    }

    // Modal close handlers
    const modalClose = document.getElementById('modalClose');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const articleModal = document.getElementById('articleModal');

    if (modalClose) {
        modalClose.addEventListener('click', hideArticleModal);
    }
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', hideArticleModal);
    }
    if (articleModal) {
        articleModal.addEventListener('click', (e) => {
            if (e.target.id === 'articleModal') {
                hideArticleModal();
            }
        });
    }
});

async function showAllArticlesModal() {
    try {
        const { data: articles, error } = await supabase
            .from('articles')
            .select('*')
            .eq('status', 'approved')
            .order('display_order', { ascending: true });

        if (error) throw error;

        const modalBody = document.getElementById('modalBody');
        if (!modalBody) return;

        if (!articles || articles.length === 0) {
            modalBody.innerHTML = '<p>No articles available yet.</p>';
        } else {
            modalBody.innerHTML = articles.map(article => {
                const date = new Date(article.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                let imageHtml = '';
                if (article.image_url) {
                    imageHtml = `<img src="${article.image_url}" alt="${escapeHtml(article.title)}" style="max-width: 100%; border-radius: 10px; margin: 20px 0;">`;
                }

                return `
                    <div class="modal-article-item" style="margin-bottom: 40px; padding-bottom: 40px; border-bottom: 1px solid #e0e0e0;">
                        ${imageHtml}
                        <div class="modal-article-meta">
                            <span class="article-page-category">${article.category.charAt(0).toUpperCase() + article.category.slice(1)}</span>
                            <span class="article-page-date">${date}</span>
                            ${article.featured ? '<span class="article-page-category" style="background: var(--accent-gold); color: var(--text-dark);">⭐ Featured</span>' : ''}
                        </div>
                        <h4 style="color: var(--primary-blue); font-size: 1.5rem; margin: 15px 0;">${escapeHtml(article.title)}</h4>
                        <p style="color: var(--text-dark); margin-bottom: 10px;"><strong>By:</strong> ${escapeHtml(article.author_name)}</p>
                        <div style="color: var(--text-dark); line-height: 1.8; white-space: pre-wrap;">${escapeHtml(article.content)}</div>
                    </div>
                `;
            }).join('');
        }

        document.getElementById('modalTitle').textContent = 'All Articles';
        document.getElementById('articleModal').classList.add('show');
    } catch (error) {
        console.error('Error loading articles:', error);
        alert('Error loading articles. Please try again.');
    }
}

function hideArticleModal() {
    const modal = document.getElementById('articleModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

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