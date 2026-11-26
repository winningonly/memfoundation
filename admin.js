import { supabase, deleteArticleImage } from './supabase-client.js';

// Check authentication using Supabase Auth
async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        window.location.href = 'login.html';
        return false;
    }

    return true;
}

// Admin Panel JavaScript
class ArticleManager {
    constructor() {
        this.articles = [];
        this.currentFilter = 'pending';
        this.init();
    }

    async init() {
        // Check authentication
        const isAuthenticated = await checkAuth();
        if (!isAuthenticated) {
            return;
        }

        this.bindEvents();
        await this.loadArticles();
        this.renderStats();
        this.renderArticles();
    }

    async loadArticles() {
        try {
            const { data, error } = await supabase
                .from('articles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            this.articles = data || [];
        } catch (error) {
            console.error('Error loading articles:', error);
            this.articles = [];
        }
    }

    bindEvents() {
        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await supabase.auth.signOut();
                window.location.href = 'login.html';
            });
        }

        // Tab filtering
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderArticles();
            });
        });

        // Modal close
        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal on outside click
        document.getElementById('articleModal').addEventListener('click', (e) => {
            if (e.target.id === 'articleModal') {
                this.closeModal();
            }
        });
    }

    renderStats() {
        const pending = this.articles.filter(a => a.status === 'pending').length;
        const approved = this.articles.filter(a => a.status === 'approved').length;
        const rejected = this.articles.filter(a => a.status === 'rejected').length;

        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('approvedCount').textContent = approved;
        document.getElementById('rejectedCount').textContent = rejected;
    }

    renderArticles() {
        const container = document.getElementById('adminArticlesList');
        const emptyState = document.getElementById('emptyState');

        let filtered = this.articles;
        if (this.currentFilter !== 'all') {
            filtered = this.articles.filter(a => a.status === this.currentFilter);
        }

        if (filtered.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        container.innerHTML = filtered.map(article => this.createArticleCard(article)).join('');

        // Bind action buttons
        container.querySelectorAll('.admin-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const articleId = e.currentTarget.dataset.articleId;
                const action = e.currentTarget.dataset.action;

                console.log('Button clicked:', action, 'Article ID:', articleId, 'Type:', typeof articleId);

                if (action === 'view') {
                    this.viewArticle(articleId);
                } else if (action === 'approve') {
                    this.approveArticle(articleId);
                } else if (action === 'reject') {
                    this.rejectArticle(articleId);
                } else if (action === 'feature') {
                    this.toggleFeature(articleId);
                } else if (action === 'set-first') {
                    this.setAsFirstFeatured(articleId);
                } else if (action === 'delete') {
                    this.deleteArticle(articleId);
                } else if (action === 'move-up') {
                    this.moveArticleOrder(articleId, -1);
                } else if (action === 'move-down') {
                    this.moveArticleOrder(articleId, 1);
                }
            });
        });
    }

    createArticleCard(article) {
        const date = new Date(article.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        const excerpt = article.content.substring(0, 150) + (article.content.length > 150 ? '...' : '');

        return `
            <div class="admin-article-card">
                <div class="admin-article-content">
                    <div class="admin-article-meta">
                        <span class="admin-article-status ${article.status}">${article.status.charAt(0).toUpperCase() + article.status.slice(1)}</span>
                        <span class="admin-article-category">${article.category.charAt(0).toUpperCase() + article.category.slice(1)}</span>
                        <span class="admin-article-date">${date}</span>
                        ${article.featured ? '<span class="admin-article-status approved">⭐ Featured</span>' : ''}
                        ${article.image_url ? '<span class="admin-article-status approved">📷 Image</span>' : ''}
                    </div>
                    <h4 class="admin-article-title">${this.escapeHtml(article.title)}</h4>
                    <p class="admin-article-excerpt">${this.escapeHtml(excerpt)}</p>
                    <p class="admin-article-author">By: ${this.escapeHtml(article.author_name)} (${this.escapeHtml(article.author_email)})</p>
                </div>
                <div class="admin-article-actions">
                    <button class="admin-btn view" data-article-id="${article.id}" data-action="view">View</button>
                    ${article.status === 'pending' ? `
                        <button class="admin-btn approve" data-article-id="${article.id}" data-action="approve">Approve</button>
                        <button class="admin-btn reject" data-article-id="${article.id}" data-action="reject">Reject</button>
                    ` : ''}
                    ${article.status === 'approved' ? `
                        <button class="admin-btn feature" data-article-id="${article.id}" data-action="feature">
                            ${article.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button class="admin-btn" data-article-id="${article.id}" data-action="set-first" title="Set as First Featured">⭐ Set First</button>
                        <button class="admin-btn" data-article-id="${article.id}" data-action="move-up" title="Move Up">↑</button>
                        <button class="admin-btn" data-article-id="${article.id}" data-action="move-down" title="Move Down">↓</button>
                    ` : ''}
                    <button class="admin-btn reject" data-article-id="${article.id}" data-action="delete">Delete</button>
                </div>
            </div>
        `;
    }

    viewArticle(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;

        const date = new Date(article.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        let imageHtml = '';
        if (article.image_url) {
            imageHtml = `
                <div style="text-align: center; margin: 0 0 20px 0;">
                    <img src="${article.image_url}" alt="${this.escapeHtml(article.title)}" style="max-width: 100%; max-height: 500px; object-fit: contain; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                </div>
            `;
        }

        document.getElementById('modalTitle').textContent = '';
        document.getElementById('modalBody').innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                ${imageHtml}
                <h2 style="color: var(--primary-blue); font-size: 2rem; margin: 20px 0 10px 0;">${this.escapeHtml(article.title)}</h2>
                <div class="modal-article-meta" style="justify-content: center;">
                    <span class="admin-article-status ${article.status}">${article.status.charAt(0).toUpperCase() + article.status.slice(1)}</span>
                    <span class="admin-article-category">${article.category.charAt(0).toUpperCase() + article.category.slice(1)}</span>
                    <span class="admin-article-date">${date}</span>
                    ${article.featured ? '<span class="admin-article-status approved">⭐ Featured</span>' : ''}
                </div>
            </div>
            <div style="background: var(--light-blue); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <p class="admin-article-author" style="margin: 0;"><strong>Author:</strong> ${this.escapeHtml(article.author_name)}</p>
                <p class="admin-article-author" style="margin: 5px 0 0 0;"><strong>Email:</strong> ${this.escapeHtml(article.author_email)}</p>
            </div>
            <div class="modal-article-content" style="background: var(--white); padding: 25px; border-radius: 10px; border: 1px solid var(--light-green);">${this.escapeHtml(article.content)}</div>
        `;

        document.getElementById('modalFooter').innerHTML = `
            ${article.status === 'pending' ? `
                <button class="admin-btn approve" data-article-id="${article.id}" data-action="approve">Approve</button>
                <button class="admin-btn reject" data-article-id="${article.id}" data-action="reject">Reject</button>
            ` : ''}
            ${article.status === 'approved' ? `
                <button class="admin-btn feature" data-article-id="${article.id}" data-action="feature">
                    ${article.featured ? 'Unfeature' : 'Feature'}
                </button>
            ` : ''}
            <button class="admin-btn reject" data-article-id="${article.id}" data-action="delete">Delete</button>
            <button class="admin-btn" style="background: var(--text-light); color: var(--white);" data-action="close-modal">Close</button>
        `;

        // Bind modal footer buttons
        document.getElementById('modalFooter').querySelectorAll('.admin-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                if (action === 'close-modal') {
                    this.closeModal();
                } else if (action === 'approve') {
                    this.approveArticle(articleId);
                    this.closeModal();
                } else if (action === 'reject') {
                    this.rejectArticle(articleId);
                    this.closeModal();
                } else if (action === 'feature') {
                    this.toggleFeature(articleId);
                    this.closeModal();
                } else if (action === 'delete') {
                    this.deleteArticle(articleId);
                    this.closeModal();
                }
            });
        });

        document.getElementById('articleModal').classList.add('show');
    }

    closeModal() {
        document.getElementById('articleModal').classList.remove('show');
    }

    async approveArticle(articleId) {
        try {
            console.log('Approving article ID:', articleId, 'Type:', typeof articleId);

            const { data, error } = await supabase
                .from('articles')
                .update({ status: 'approved', updated_at: new Date().toISOString() })
                .eq('id', articleId)
                .select();

            if (error) {
                console.error('Supabase error:', error);
                console.error('Error code:', error.code);
                console.error('Error message:', error.message);
                console.error('Error details:', error.details);
                console.error('Error hint:', error.hint);
                throw error;
            }

            if (!data || data.length === 0) {
                throw new Error('No rows updated. Check the article ID and your RLS update policy.');
            }

            console.log('Article approved successfully:', data);

            // Show confirmation
            alert('✓ Article approved successfully!');

            await this.loadArticles();
            this.renderStats();
            this.renderArticles();
        } catch (error) {
            console.error('Error approving article:', error);
            alert(`Error approving article: ${error.message || 'Unknown error'}`);
        }
    }

    async rejectArticle(articleId) {
        if (!confirm('Are you sure you want to reject this article?')) {
            return;
        }

        try {
            const { data, error } = await supabase
                .from('articles')
                .update({ status: 'rejected', featured: false, updated_at: new Date().toISOString() })
                .eq('id', articleId)
                .select();

            if (error) throw error;

            if (!data || data.length === 0) {
                throw new Error('No rows updated. Check the article ID and your RLS update policy.');
            }

            alert('✓ Article rejected successfully.');

            await this.loadArticles();
            this.renderStats();
            this.renderArticles();
        } catch (error) {
            console.error('Error rejecting article:', error);
            alert('Error rejecting article. Please try again.');
        }
    }

    async toggleFeature(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article || article.status !== 'approved') return;

        const newFeaturedState = !article.featured;
        const actionText = newFeaturedState ? 'feature' : 'unfeature';

        if (!confirm(`Are you sure you want to ${actionText} this article?`)) {
            return;
        }

        try {
            const { data, error } = await supabase
                .from('articles')
                .update({ featured: newFeaturedState, updated_at: new Date().toISOString() })
                .eq('id', articleId)
                .select();

            if (error) throw error;

            if (!data || data.length === 0) {
                throw new Error('No rows updated. Check the article ID and your RLS update policy.');
            }

            alert(`✓ Article ${newFeaturedState ? 'featured' : 'unfeatured'} successfully.`);

            await this.loadArticles();
            this.renderArticles();
        } catch (error) {
            console.error('Error toggling feature:', error);
            alert('Error updating article. Please try again.');
        }
    }

    async deleteArticle(articleId) {
        if (!confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
            return;
        }

        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;

        try {
            // Delete image if exists
            if (article.image_url) {
                await deleteArticleImage(article.image_url);
            }

            // Delete article from database
            const { data, error } = await supabase
                .from('articles')
                .delete()
                .eq('id', articleId)
                .select();

            if (error) throw error;

            alert('✓ Article deleted successfully.');

            await this.loadArticles();
            this.renderStats();
            this.renderArticles();
        } catch (error) {
            console.error('Error deleting article:', error);
            alert('Error deleting article. Please try again.');
        }
    }

    async setAsFirstFeatured(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article || article.status !== 'approved' || !article.featured) {
            alert('This article must be approved and featured to be set as first.');
            return;
        }

        if (!article.image_url) {
            alert('The first featured article must have an image.');
            return;
        }

        try {
            // Get all featured articles
            const featuredArticles = this.articles.filter(a => a.status === 'approved' && a.featured);

            // Set display_order: first article = 0, others increment
            const updates = featuredArticles.map((a, index) => {
                if (a.id === articleId) {
                    return { id: a.id, display_order: 0 };
                } else {
                    return { id: a.id, display_order: index + 1 };
                }
            });

            // Update all articles
            for (const update of updates) {
                await supabase
                    .from('articles')
                    .update({ display_order: update.display_order, updated_at: new Date().toISOString() })
                    .eq('id', update.id);
            }

            alert('✓ Article set as first featured successfully!');

            await this.loadArticles();
            this.renderArticles();
        } catch (error) {
            console.error('Error setting as first featured:', error);
            alert('Error updating article order. Please try again.');
        }
    }

    async moveArticleOrder(articleId, direction) {
        const featuredArticles = this.articles.filter(a => a.status === 'approved' && a.featured);
        const currentIndex = featuredArticles.findIndex(a => a.id === articleId);
        
        if (currentIndex === -1) return;

        const newIndex = currentIndex + direction;
        if (newIndex < 0 || newIndex >= featuredArticles.length) return;

        const currentArticle = featuredArticles[currentIndex];
        const targetArticle = featuredArticles[newIndex];

        // Swap display_order values
        const tempOrder = currentArticle.display_order || currentIndex;
        const targetOrder = targetArticle.display_order || newIndex;

        try {
            // Update both articles
            await supabase
                .from('articles')
                .update({ display_order: targetOrder, updated_at: new Date().toISOString() })
                .eq('id', articleId);

            await supabase
                .from('articles')
                .update({ display_order: tempOrder, updated_at: new Date().toISOString() })
                .eq('id', targetArticle.id);

            await this.loadArticles();
            this.renderArticles();
        } catch (error) {
            console.error('Error moving article:', error);
            alert('Error updating article order. Please try again.');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ArticleManager();
});
