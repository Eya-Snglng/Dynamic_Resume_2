// Dashboard JavaScript - Complete CRUD Implementation
let currentSection = 'about';
let editingId = null;

$(document).ready(function() {
    // Navigation
    $('.nav-link').on('click', function(e) {
        e.preventDefault();
        const section = $(this).data('section');
        switchSection(section);
    });
    
    // Load initial data
    loadAboutData();
});

function switchSection(section) {
    currentSection = section;
    editingId = null;
    
    // Update navigation
    $('.nav-link').removeClass('active');
    $(`.nav-link[data-section="${section}"]`).addClass('active');
    
    // Update content sections
    $('.content-section').removeClass('active');
    $(`#${section}-section`).addClass('active');
    
    // Load section data
    switch(section) {
        case 'about':
            loadAboutData();
            break;
        case 'skills':
            loadSkillsData();
            break;
        case 'work-experience':
            loadWorkExperienceData();
            break;
        case 'projects':
            loadProjectsData();
            break;
        case 'education':
            loadEducationData();
            break;
        case 'media':
            loadMediaData();
            break;
        case 'testimonials':
            loadTestimonialsData();
            break;
        case 'stats':
            loadStatsData();
            break;
    }
}

function showAlert(message, type = 'success') {
    const alert = $(`
        <div class="alert ${type}">
            ${message}
        </div>
    `);
    $('#alertContainer').html(alert);
    setTimeout(() => alert.fadeOut(), 3000);
}

function closeModal(modalId) {
    $(`#${modalId}`).hide();
    $(`#${modalId}`).remove();
    editingId = null;
}

// ==================== ABOUT SECTION ====================
function loadAboutData() {
    $.get('api/about.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openAboutModal()">Add New About Section</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Content</th>
                            <th>Order</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No about sections found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.section_type}</td>
                            <td>${item.content ? item.content.substring(0, 50) + '...' : '(empty)'}</td>
                            <td>${item.display_order}</td>
                            <td>
                                <button class="btn-edit" onclick="editAbout(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteAbout(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#about-content').html(html);
        }
    });
}

function openAboutModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="aboutModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} About Section</h2>
                    <span class="close" onclick="closeModal('aboutModal')">&times;</span>
                </div>
                <form id="aboutForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Section Type</label>
                        <select name="section_type" required>
                            <option value="intro">Introduction</option>
                            <option value="description">Description</option>
                            <option value="motto">Motto</option>
                            <option value="strengths">Strengths</option>
                            <option value="interests">Interests</option>
                            <option value="name">Name</option>
                            <option value="title">Title</option>
                            <option value="location">Location</option>
                            <option value="cv_link">CV Link</option>
                            <option value="email">Email</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Content</label>
                        <textarea name="content" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('aboutModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/about.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#aboutForm [name="section_type"]').val(item.section_type);
                    $('#aboutForm [name="content"]').val(item.content);
                    $('#aboutForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#aboutForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/about.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('aboutModal');
                        loadAboutData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('aboutModal');
                    loadAboutData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editAbout(id) {
    openAboutModal(id);
}

function deleteAbout(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        $.ajax({
            url: 'api/about.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadAboutData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== SKILLS SECTION ====================
function loadSkillsData() {
    $.get('api/skills.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openSkillModal()">Add New Skill</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Skill Name</th>
                            <th>Proficiency</th>
                            <th>Order</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No skills found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.skill_name}</td>
                            <td>${item.proficiency}%</td>
                            <td>${item.display_order}</td>
                            <td>
                                <button class="btn-edit" onclick="editSkill(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteSkill(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#skills-content').html(html);
        }
    });
}

function openSkillModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="skillModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Skill</h2>
                    <span class="close" onclick="closeModal('skillModal')">&times;</span>
                </div>
                <form id="skillForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Skill Name</label>
                        <input type="text" name="skill_name" required>
                    </div>
                    <div class="form-group">
                        <label>Proficiency (0-100%)</label>
                        <input type="number" name="proficiency" min="0" max="100" required>
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('skillModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/skills.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#skillForm [name="skill_name"]').val(item.skill_name);
                    $('#skillForm [name="proficiency"]').val(item.proficiency);
                    $('#skillForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#skillForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/skills.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('skillModal');
                        loadSkillsData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('skillModal');
                    loadSkillsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editSkill(id) {
    openSkillModal(id);
}

function deleteSkill(id) {
    if (confirm('Are you sure you want to delete this skill?')) {
        $.ajax({
            url: 'api/skills.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadSkillsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== WORK EXPERIENCE SECTION ====================
function loadWorkExperienceData() {
    $.get('api/work-experience.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openWorkExperienceModal()">Add New Work Experience</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Duration</th>
                            <th>Location</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No work experience found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.title}</td>
                            <td>${item.duration || '-'}</td>
                            <td>${item.location || '-'}</td>
                            <td>
                                <button class="btn-edit" onclick="editWorkExperience(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteWorkExperience(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#work-experience-content').html(html);
        }
    });
}

function openWorkExperienceModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="workExperienceModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Work Experience</h2>
                    <span class="close" onclick="closeModal('workExperienceModal')">&times;</span>
                </div>
                <form id="workExperienceForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Title</label>
                        <input type="text" name="title" required placeholder="e.g., Software Developer">
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea name="description" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Duration</label>
                        <input type="text" name="duration" placeholder="e.g., Dec 2024 – Jan 2025">
                    </div>
                    <div class="form-group">
                        <label>Location</label>
                        <input type="text" name="location" placeholder="e.g., Cavite, Philippines">
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('workExperienceModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/work-experience.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#workExperienceForm [name="title"]').val(item.title);
                    $('#workExperienceForm [name="description"]').val(item.description);
                    $('#workExperienceForm [name="duration"]').val(item.duration);
                    $('#workExperienceForm [name="location"]').val(item.location);
                    $('#workExperienceForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#workExperienceForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/work-experience.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('workExperienceModal');
                        loadWorkExperienceData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('workExperienceModal');
                    loadWorkExperienceData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editWorkExperience(id) {
    openWorkExperienceModal(id);
}

function deleteWorkExperience(id) {
    if (confirm('Are you sure you want to delete this work experience?')) {
        $.ajax({
            url: 'api/work-experience.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadWorkExperienceData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== PROJECTS SECTION ====================
function loadProjectsData() {
    $.get('api/projects.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openProjectModal()">Add New Career Project</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Project Name</th>
                            <th>Technologies</th>
                            <th>Duration</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No career projects found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.project_name || item.title || '-'}</td>
                            <td>${item.technologies || '-'}</td>
                            <td>${item.duration || '-'}</td>
                            <td>
                                <button class="btn-edit" onclick="editProject(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteProject(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#projects-content').html(html);
        }
    });
}

function openProjectModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="projectModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Career Project</h2>
                    <span class="close" onclick="closeModal('projectModal')">&times;</span>
                </div>
                <form id="projectForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Project Name</label>
                        <input type="text" name="project_name" required placeholder="e.g., The POS System">
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea name="description" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Technologies Used</label>
                        <input type="text" name="technologies" placeholder="e.g., PHP, MySQL, JavaScript">
                    </div>
                    <div class="form-group">
                        <label>Duration</label>
                        <input type="text" name="duration" placeholder="e.g., Dec 2024 – Jan 2025">
                    </div>
                    <div class="form-group">
                        <label>Project Link</label>
                        <input type="url" name="project_link" placeholder="https://...">
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <p style="color: #6c6c6c; font-size: 1.2rem; margin-top: 1rem;"><strong>Note:</strong> To add images for this project, go to Media Management and associate an uploaded image with this project.</p>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('projectModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/projects.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#projectForm [name="project_name"]').val(item.project_name || item.title || '');
                    $('#projectForm [name="description"]').val(item.description);
                    $('#projectForm [name="technologies"]').val(item.technologies);
                    $('#projectForm [name="duration"]').val(item.duration);
                    $('#projectForm [name="project_link"]').val(item.project_link);
                    $('#projectForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#projectForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/projects.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('projectModal');
                        loadProjectsData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('projectModal');
                    loadProjectsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editProject(id) {
    openProjectModal(id);
}

function deleteProject(id) {
    if (confirm('Are you sure you want to delete this project?')) {
        $.ajax({
            url: 'api/projects.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadProjectsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== EDUCATION SECTION ====================
function loadEducationData() {
    $.get('api/education.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openEducationModal()">Add New Education/Certification</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Title</th>
                            <th>Institution</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="5" style="text-align: center; padding: 2rem;">No education/certifications found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.type}</td>
                            <td>${item.title}</td>
                            <td>${item.institution || '-'}</td>
                            <td>${item.date_issued || '-'}</td>
                            <td>
                                <button class="btn-edit" onclick="editEducation(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteEducation(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#education-content').html(html);
        }
    });
}

function openEducationModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="educationModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Education/Certification</h2>
                    <span class="close" onclick="closeModal('educationModal')">&times;</span>
                </div>
                <form id="educationForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Type</label>
                        <select name="type" required>
                            <option value="education">Education</option>
                            <option value="certification">Certification</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Title</label>
                        <input type="text" name="title" required>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea name="description"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Date Issued</label>
                        <input type="text" name="date_issued" placeholder="e.g., July 12, 2025">
                    </div>
                    <div class="form-group">
                        <label>Institution</label>
                        <input type="text" name="institution">
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('educationModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/education.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#educationForm [name="type"]').val(item.type);
                    $('#educationForm [name="title"]').val(item.title);
                    $('#educationForm [name="description"]').val(item.description);
                    $('#educationForm [name="date_issued"]').val(item.date_issued);
                    $('#educationForm [name="institution"]').val(item.institution);
                    $('#educationForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#educationForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/education.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('educationModal');
                        loadEducationData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('educationModal');
                    loadEducationData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editEducation(id) {
    openEducationModal(id);
}

function deleteEducation(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        $.ajax({
            url: 'api/education.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadEducationData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== MEDIA SECTION ====================
function loadMediaData() {
    // Load projects for association
    $.get('api/projects.php', function(projectsResponse) {
        // Load media
        $.get('api/media.php', function(response) {
            if (response.success) {
                let html = `
                    <div style="margin-bottom: 2rem;">
                        <button class="btn-primary" onclick="openMediaModal()">Upload New Image</button>
                    </div>
                    <h3 style="margin-bottom: 1rem;">Cover Image</h3>
                    <div id="cover-image-section" style="margin-bottom: 2rem; padding: 1rem; background: #f9f9f9; border-radius: 4px;">
                        <p>No cover image set. Upload an image and set it as cover.</p>
                    </div>
                    <h3 style="margin-bottom: 1rem;">All Media</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                `;
                
                if (response.data.length === 0) {
                    html += '<p>No media files found. Click "Upload New Image" to add one.</p>';
                } else {
                    let coverImage = null;
                    response.data.forEach(item => {
                        if (item.is_cover == 1 || item.is_cover === true) {
                            coverImage = item;
                        }
                    });
                    
                    // Show cover image
                    if (coverImage) {
                        $('#cover-image-section').html(`
                            <div style="display: flex; align-items: center; gap: 1rem;">
                                <img src="../${coverImage.file_path}" style="width: 150px; height: 150px; object-fit: cover; border-radius: 4px;">
                                <div>
                                    <p><strong>Current Cover Image:</strong> ${coverImage.file_name}</p>
                                    <button class="btn-delete" onclick="removeCoverImage(${coverImage.id})">Remove as Cover</button>
                                </div>
                            </div>
                        `);
                    }
                    
                    // Create project name map
                    const projectMap = {};
                    if (projectsResponse.success && projectsResponse.data) {
                        projectsResponse.data.forEach(project => {
                            projectMap[project.id] = project.project_name || project.title || 'Project #' + project.id;
                        });
                    }
                    
                    response.data.forEach(item => {
                        const isCover = item.is_cover == 1 || item.is_cover === true;
                        const projectName = item.related_id && projectMap[item.related_id] ? projectMap[item.related_id] : null;
                        html += `
                            <div style="border: 1px solid #E8E8E8; padding: 1rem; border-radius: 4px; ${isCover ? 'border: 2px solid #862121;' : ''}">
                                <img src="../${item.file_path}" style="width: 100%; height: 150px; object-fit: cover; margin-bottom: 0.5rem; border-radius: 4px;">
                                <p style="font-size: 1.2rem; margin-bottom: 0.5rem; word-break: break-word;">${item.file_name}</p>
                                <p style="font-size: 1rem; color: #6c6c6c; margin-bottom: 0.5rem;">Type: ${item.media_type}</p>
                                ${projectName ? `<p style="font-size: 1rem; color: #862121; font-weight: bold; margin-bottom: 0.5rem;">✓ Linked to: ${projectName}</p>` : ''}
                                ${!isCover ? `<button class="btn-primary" style="width: 100%; margin-bottom: 0.5rem;" onclick="setCoverImage(${item.id})">Set as Cover</button>` : '<p style="color: #862121; font-weight: bold; margin-bottom: 0.5rem;">✓ Cover Image</p>'}
                                <button class="btn-edit" style="width: 100%; margin-bottom: 0.5rem;" onclick="associateWithProject(${item.id})">${projectName ? 'Change Project Link' : 'Link to Project'}</button>
                                <button class="btn-delete" style="width: 100%;" onclick="deleteMedia(${item.id})">Delete</button>
                            </div>
                        `;
                    });
                }
                
                html += '</div>';
                $('#media-content').html(html);
            }
        });
    });
}

function openMediaModal() {
    $.get('api/projects.php', function(projectsResponse) {
        let projectOptions = '<option value="0">None (Upload only)</option>';
        if (projectsResponse.success && projectsResponse.data) {
            projectsResponse.data.forEach(project => {
                const projectName = project.project_name || project.title || 'Project #' + project.id;
                projectOptions += `<option value="${project.id}">${projectName}</option>`;
            });
        }
        
        const modal = $(`
            <div class="modal" id="mediaModal" style="display: block;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Upload Image</h2>
                        <span class="close" onclick="closeModal('mediaModal')">&times;</span>
                    </div>
                    <form id="mediaForm" enctype="multipart/form-data">
                        <div class="form-group">
                            <label>Select Image File</label>
                            <input type="file" name="file" accept="image/*" required>
                            <small style="color: #6c6c6c; display: block; margin-top: 0.5rem;">Browse and select an image file from your computer (JPEG, PNG, GIF, WebP - Max 5MB)</small>
                        </div>
                        <div class="form-group">
                            <label>Media Type</label>
                            <select name="media_type" id="mediaTypeSelect">
                                <option value="profile">Profile/Cover</option>
                                <option value="project">Project Image</option>
                                <option value="background">Background</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div class="form-group" id="projectSelectGroup">
                            <label>Associate with Career Project (Optional)</label>
                            <select name="related_id">
                                ${projectOptions}
                            </select>
                            <small style="color: #6c6c6c; display: block; margin-top: 0.5rem;">Select a project to link this image to, or leave as "None" to upload without association</small>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" name="set_as_cover" value="1" id="setAsCoverCheck"> Set as Main Cover Image
                            </label>
                            <small style="color: #6c6c6c; display: block; margin-top: 0.5rem;">Check this to set this image as the main profile/cover picture for the resume</small>
                        </div>
                        <button type="submit" class="btn-primary">Upload Image</button>
                        <button type="button" class="btn" onclick="closeModal('mediaModal')" style="margin-left: 1rem;">Cancel</button>
                    </form>
                </div>
            </div>
        `);
        $('#modalContainer').html(modal);
        
        // Auto-select project type if cover is checked
        $('#setAsCoverCheck').on('change', function() {
            if ($(this).is(':checked')) {
                $('#mediaTypeSelect').val('profile');
            }
        });
        
        $('#mediaForm').off('submit').on('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            
            $.ajax({
                url: 'api/upload.php',
                method: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function(response) {
                    if (response.success) {
                        // If set as cover, set it
                        if ($('#mediaForm [name="set_as_cover"]').is(':checked')) {
                            $.post('api/set-cover.php', {media_id: response.media_id}, function(coverResponse) {
                                if (coverResponse.success) {
                                    showAlert('Image uploaded and set as cover successfully');
                                } else {
                                    showAlert('Image uploaded but failed to set as cover', 'error');
                                }
                                closeModal('mediaModal');
                                loadMediaData();
                            }, 'json');
                        } else {
                            showAlert(response.message);
                            closeModal('mediaModal');
                            loadMediaData();
                        }
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        });
    });
}

function setCoverImage(mediaId) {
    $.post('api/set-cover.php', {media_id: mediaId}, function(response) {
        if (response.success) {
            showAlert(response.message);
            loadMediaData();
        } else {
            showAlert(response.message, 'error');
        }
    }, 'json');
}

function removeCoverImage(mediaId) {
    if (confirm('Remove this image as cover?')) {
        $.post('api/set-cover.php', {media_id: 0}, function(response) {
            showAlert('Cover image removed');
            loadMediaData();
        }, 'json');
    }
}

function associateWithProject(mediaId) {
    // Get current media info and projects
    $.get('api/media.php', function(mediaResponse) {
        const currentMedia = mediaResponse.data.find(m => m.id == mediaId);
        const currentProjectId = currentMedia ? (currentMedia.related_id || 0) : 0;
        
        $.get('api/projects.php', function(projectsResponse) {
            let projectOptions = '<option value="0">None (Remove Association)</option>';
            if (projectsResponse.success && projectsResponse.data) {
                projectsResponse.data.forEach(project => {
                    const projectName = project.project_name || project.title || 'Project #' + project.id;
                    const selected = project.id == currentProjectId ? 'selected' : '';
                    projectOptions += `<option value="${project.id}" ${selected}>${projectName}</option>`;
                });
            }
            
            const modal = $(`
                <div class="modal" id="associateModal" style="display: block;">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2>Link Image to Career Project</h2>
                            <span class="close" onclick="closeModal('associateModal')">&times;</span>
                        </div>
                        <form id="associateForm">
                            <div class="form-group">
                                <label>Select Career Project</label>
                                <select name="related_id" required>
                                    ${projectOptions}
                                </select>
                                <small style="color: #6c6c6c; display: block; margin-top: 0.5rem;">Select a project to link this image to, or "None" to remove the association</small>
                            </div>
                            <button type="submit" class="btn-primary">Save Association</button>
                            <button type="button" class="btn" onclick="closeModal('associateModal')" style="margin-left: 1rem;">Cancel</button>
                        </form>
                    </div>
                </div>
            `);
            $('#modalContainer').html(modal);
            
            $('#associateForm').off('submit').on('submit', function(e) {
                e.preventDefault();
                const formData = new FormData(this);
                const relatedId = parseInt(formData.get('related_id'));
                
                $.ajax({
                    url: 'api/media.php',
                    method: 'PUT',
                    data: $.param({id: mediaId, related_id: relatedId, media_type: relatedId > 0 ? 'project' : 'other'}),
                    contentType: 'application/x-www-form-urlencoded',
                    success: function(response) {
                        if (response.success) {
                            showAlert(relatedId > 0 ? 'Image linked to project successfully' : 'Project association removed successfully');
                            closeModal('associateModal');
                            loadMediaData();
                        } else {
                            showAlert(response.message, 'error');
                        }
                    }
                });
            });
        });
    });
}

function deleteMedia(id) {
    if (confirm('Are you sure you want to delete this media?')) {
        $.ajax({
            url: 'api/media.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadMediaData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== TESTIMONIALS SECTION ====================
function loadTestimonialsData() {
    $.get('api/testimonials.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openTestimonialModal()">Add New Testimonial</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Company</th>
                            <th>Content Preview</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="5" style="text-align: center; padding: 2rem;">No testimonials found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.role || '-'}</td>
                            <td>${item.company || '-'}</td>
                            <td>${item.content ? item.content.substring(0, 50) + '...' : '-'}</td>
                            <td>
                                <button class="btn-edit" onclick="editTestimonial(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteTestimonial(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#testimonials-content').html(html);
        }
    });
}

function openTestimonialModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="testimonialModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Testimonial</h2>
                    <span class="close" onclick="closeModal('testimonialModal')">&times;</span>
                </div>
                <form id="testimonialForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" required>
                    </div>
                    <div class="form-group">
                        <label>Role</label>
                        <input type="text" name="role" placeholder="e.g., Software Dev">
                    </div>
                    <div class="form-group">
                        <label>Company</label>
                        <input type="text" name="company" placeholder="e.g., Apple">
                    </div>
                    <div class="form-group">
                        <label>Content</label>
                        <textarea name="content" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Avatar URL</label>
                        <input type="text" name="avatar_url" placeholder="e.g., images/avatars/jm.jpg">
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('testimonialModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/testimonials.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#testimonialForm [name="name"]').val(item.name);
                    $('#testimonialForm [name="role"]').val(item.role);
                    $('#testimonialForm [name="company"]').val(item.company);
                    $('#testimonialForm [name="content"]').val(item.content);
                    $('#testimonialForm [name="avatar_url"]').val(item.avatar_url);
                    $('#testimonialForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#testimonialForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/testimonials.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('testimonialModal');
                        loadTestimonialsData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('testimonialModal');
                    loadTestimonialsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editTestimonial(id) {
    openTestimonialModal(id);
}

function deleteTestimonial(id) {
    if (confirm('Are you sure you want to delete this testimonial?')) {
        $.ajax({
            url: 'api/testimonials.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadTestimonialsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}

// ==================== STATS SECTION ====================
function loadStatsData() {
    $.get('api/stats.php', function(response) {
        if (response.success) {
            let html = `
                <div style="margin-bottom: 2rem;">
                    <button class="btn-primary" onclick="openStatModal()">Add New Statistic</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Value</th>
                            <th>Highlighted</th>
                            <th>Order</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            if (response.data.length === 0) {
                html += '<tr><td colspan="5" style="text-align: center; padding: 2rem;">No statistics found. Click "Add New" to create one.</td></tr>';
            } else {
                response.data.forEach(item => {
                    html += `
                        <tr>
                            <td>${item.stat_name}</td>
                            <td>${item.stat_value}</td>
                            <td>${item.is_highlighted == 1 || item.is_highlighted === true ? 'Yes' : 'No'}</td>
                            <td>${item.display_order}</td>
                            <td>
                                <button class="btn-edit" onclick="editStat(${item.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteStat(${item.id})">Delete</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += '</tbody></table>';
            $('#stats-content').html(html);
        }
    });
}

function openStatModal(id = null) {
    editingId = id;
    const modal = $(`
        <div class="modal" id="statModal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${id ? 'Edit' : 'Add'} Statistic</h2>
                    <span class="close" onclick="closeModal('statModal')">&times;</span>
                </div>
                <form id="statForm">
                    <input type="hidden" name="id" value="${id || ''}">
                    <div class="form-group">
                        <label>Stat Name</label>
                        <input type="text" name="stat_name" required placeholder="e.g., Awards Received">
                    </div>
                    <div class="form-group">
                        <label>Stat Value</label>
                        <input type="number" name="stat_value" required>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" name="is_highlighted" value="1"> Highlighted (for special display)
                        </label>
                    </div>
                    <div class="form-group">
                        <label>Display Order</label>
                        <input type="number" name="display_order" value="0">
                    </div>
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn" onclick="closeModal('statModal')" style="margin-left: 1rem;">Cancel</button>
                </form>
            </div>
        </div>
    `);
    $('#modalContainer').html(modal);
    
    if (id) {
        $.get('api/stats.php', function(response) {
            if (response.success) {
                const item = response.data.find(i => i.id == id);
                if (item) {
                    $('#statForm [name="stat_name"]').val(item.stat_name);
                    $('#statForm [name="stat_value"]').val(item.stat_value);
                    $('#statForm [name="is_highlighted"]').prop('checked', item.is_highlighted == 1 || item.is_highlighted === true);
                    $('#statForm [name="display_order"]').val(item.display_order);
                }
            }
        });
    }
    
    $('#statForm').off('submit').on('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const method = id ? 'PUT' : 'POST';
        const url = 'api/stats.php';
        
        if (method === 'PUT') {
            const data = Object.fromEntries(formData);
            $.ajax({
                url: url,
                method: 'PUT',
                data: $.param(data),
                contentType: 'application/x-www-form-urlencoded',
                success: function(response) {
                    if (response.success) {
                        showAlert(response.message);
                        closeModal('statModal');
                        loadStatsData();
                    } else {
                        showAlert(response.message, 'error');
                    }
                }
            });
        } else {
            $.post(url, Object.fromEntries(formData), function(response) {
                if (response.success) {
                    showAlert(response.message);
                    closeModal('statModal');
                    loadStatsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }, 'json');
        }
    });
}

function editStat(id) {
    openStatModal(id);
}

function deleteStat(id) {
    if (confirm('Are you sure you want to delete this statistic?')) {
        $.ajax({
            url: 'api/stats.php',
            method: 'DELETE',
            data: $.param({id: id}),
            contentType: 'application/x-www-form-urlencoded',
            success: function(response) {
                if (response.success) {
                    showAlert(response.message);
                    loadStatsData();
                } else {
                    showAlert(response.message, 'error');
                }
            }
        });
    }
}
