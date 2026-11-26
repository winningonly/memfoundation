import { supabase } from './supabase-client.js';

// Articles Page JavaScript
class ArticlesPage {
    constructor() {
        this.articles = [];
        this.currentCategory = 'all';
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.loadArticles();
        this.renderArticles();
    }

    async loadArticles() {
        try {
            const { data, error } = await supabase
                .from('articles')
                .select('*')
                .eq('status', 'approved')
                .order('created_at', { ascending: false });

            if (error) throw error;
            this.articles = data || [];
        } catch (error) {
            console.error('Error loading articles:', error);
            this.articles = [];
        }
    }

    bindEvents() {
        // Category filter
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategory = e.target.dataset.category;
                this.renderArticles();
            });
        });

        // Modal close
        document.getElementById('detailModalClose').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('detailModalCloseBtn').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal on outside click
        document.getElementById('articleDetailModal').addEventListener('click', (e) => {
            if (e.target.id === 'articleDetailModal') {
                this.closeModal();
            }
        });
    }

    renderArticles() {
        const container = document.getElementById('articlesPageList');
        const emptyState = document.getElementById('articlesEmptyState');

        // Filter by category
        let filtered = this.articles;
        if (this.currentCategory !== 'all') {
            filtered = this.articles.filter(a => a.category === this.currentCategory);
        }

        if (filtered.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        container.innerHTML = filtered.map(article => this.createArticleCard(article)).join('');

        // Bind expand buttons
        container.querySelectorAll('.expand-article-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const articleId = e.target.dataset.articleId;
                this.toggleArticleExpand(articleId);
            });
        });
    }

    createArticleCard(article) {
        const date = new Date(article.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        let imageHtml = '';
        if (article.image_url) {
            imageHtml = `<img src="${article.image_url}" alt="${this.escapeHtml(article.title)}" class="article-list-image">`;
        }

        return `
            <div class="article-list-item" id="article-${article.id}">
                <div class="article-list-header" onclick="window.toggleArticle('${article.id}')">
                    ${imageHtml}
                    <div class="article-list-content">
                        <div class="article-page-meta">
                            <span class="article-page-category">${article.category.charAt(0).toUpperCase() + article.category.slice(1)}</span>
                            <span class="article-page-date">${date}</span>
                            ${article.featured ? '<span class="article-page-category" style="background: var(--accent-gold); color: var(--text-dark);">⭐ Featured</span>' : ''}
                        </div>
                        <h4 class="article-page-title">${this.escapeHtml(article.title)}</h4>
                        <p class="article-page-author">By: ${this.escapeHtml(article.author_name)}</p>
                        <button class="expand-article-btn" data-article-id="${article.id}">Read More ↓</button>
                    </div>
                </div>
                <div class="article-list-expanded" id="expanded-${article.id}" style="display: none;">
                    <div class="article-full-content">
                        ${this.escapeHtml(article.content)}
                    </div>
                </div>
            </div>
        `;
    }

    toggleArticleExpand(articleId) {
        const expandedDiv = document.getElementById(`expanded-${articleId}`);
        const btn = document.querySelector(`[data-article-id="${articleId}"]`);

        if (expandedDiv.style.display === 'none') {
            expandedDiv.style.display = 'block';
            btn.textContent = 'Read Less ↑';
        } else {
            expandedDiv.style.display = 'none';
            btn.textContent = 'Read More ↓';
        }
    }
}

// Make toggle function globally available
window.toggleArticle = (articleId) => {
    const expandedDiv = document.getElementById(`expanded-${articleId}`);
    const btn = document.querySelector(`[data-article-id="${articleId}"]`);

    if (expandedDiv && btn) {
        if (expandedDiv.style.display === 'none') {
            expandedDiv.style.display = 'block';
            btn.textContent = 'Read Less ↑';
        } else {
            expandedDiv.style.display = 'none';
            btn.textContent = 'Read More ↓';
        }
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ArticlesPage();
});
