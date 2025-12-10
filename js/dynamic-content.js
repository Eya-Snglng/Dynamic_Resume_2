// Dynamic Content Loader for Frontend - Always displays content
$(document).ready(function() {
    loadCoverImage();
    loadAboutContent();
    loadSkillsContent();
    loadWorkExperienceContent();
    loadProjectsContent();
    loadEducationContent();
    loadTestimonials();
    loadStats();
});

// Load cover image
function loadCoverImage() {
    $.get('api/public/cover-image.php', function(response) {
        if (response.success && response.data && response.data.file_path) {
            $('.s-home').attr('data-image-src', response.data.file_path);
            // Update background if parallax is not working
            $('.s-home').css('background-image', 'url(' + response.data.file_path + ')');
        }
    }).fail(function() {
        // Keep default image if API fails
    });
}

function loadAboutContent() {
    $.get('api/public/about.php', function(response) {
        if (response.success) {
            const data = {};
            response.data.forEach(item => {
                data[item.section_type] = item.content;
            });
            
            // Update home section - always show something
            if (data.name) {
                $('.home-content h1').html(data.name);
            } else if ($('.home-content h1').text().trim() === '') {
                $('.home-content h1').html('Welcome');
            }
            
            if (data.title) {
                $('.home-content h3').text(data.title);
            }
            
            // Update about section
            if (data.description) {
                $('.section-intro .lead').text(data.description);
            } else if ($('.section-intro .lead').text().trim() === '') {
                $('.section-intro .lead').text('About me');
            }
            
            if (data.intro) {
                const introP = $('.about-content .left h3').next('p');
                if (introP.length) {
                    introP.text(data.intro);
                } else {
                    $('.about-content .left h3').after('<p>' + data.intro + '</p>');
                }
            }
            
            // Add additional info
            let aboutText = '';
            if (data.motto) aboutText += '<p><strong>Motto:</strong> ' + data.motto + '</p>';
            if (data.strengths) aboutText += '<p><strong>Strengths:</strong> ' + data.strengths + '</p>';
            if (data.interests) aboutText += '<p><strong>Interests:</strong> ' + data.interests + '</p>';
            if (aboutText) {
                $('.about-content .left').append(aboutText);
            }
        }
    }).fail(function() {
        // Keep default content if API fails
    });
}

function loadSkillsContent() {
    $.get('api/public/skills.php', function(response) {
        if (response.success && response.data && response.data.length > 0) {
            let skillsHtml = '';
            response.data.forEach(skill => {
                const percent = skill.proficiency;
                const percentClass = 'percent' + percent;
                skillsHtml += `
                    <li>
                        <div class="progress ${percentClass}"><span>${percent}%</span></div>
                        <strong>${skill.skill_name}</strong>
                    </li>
                `;
            });
            $('.skill-bars').html(skillsHtml);
        } else {
            // Show placeholder if no skills
            $('.skill-bars').html('<li><p style="color: #6c6c6c;">No skills added yet.</p></li>');
        }
    }).fail(function() {
        $('.skill-bars').html('<li><p style="color: #6c6c6c;">Unable to load skills.</p></li>');
    });
}

function loadWorkExperienceContent() {
    $.get('api/public/work-experience.php', function(response) {
        if (response.success && response.data && response.data.length > 0) {
            // Update timeline with work experience
            let leftTimeline = '';
            let rightTimeline = '';
            response.data.forEach((exp, index) => {
                const timelineHtml = `
                    <div class="timeline__block">
                        <div class="timeline__bullet"></div>
                        <div class="timeline__header">
                            <p class="timeline__timeframe">${exp.duration || ''}</p>
                            <h3>${exp.title}</h3>
                            ${exp.location ? '<h5>' + exp.location + '</h5>' : ''}
                        </div>
                        <div class="timeline__desc">
                            <p>${exp.description || ''}</p>
                        </div>
                    </div>
                `;
                
                if (index % 2 === 0) {
                    leftTimeline += timelineHtml;
                } else {
                    rightTimeline += timelineHtml;
                }
            });
            
            if (leftTimeline) $('.about-content--timeline .left .timeline').html(leftTimeline);
            if (rightTimeline) $('.about-content--timeline .right .timeline').html(rightTimeline);
        } else {
            $('.about-content--timeline .left .timeline').html('<div class="timeline__block"><p style="color: #6c6c6c;">No work experience added yet.</p></div>');
        }
    }).fail(function() {
        $('.about-content--timeline .left .timeline').html('<div class="timeline__block"><p style="color: #6c6c6c;">Unable to load work experience.</p></div>');
    });
}

function loadProjectsContent() {
    // First load projects, then load media to get associated images
    $.get('api/public/projects.php', function(projectsResponse) {
        if (projectsResponse.success && projectsResponse.data && projectsResponse.data.length > 0) {
            // Load media to get project images
            $.get('api/public/media.php', function(mediaResponse) {
                const mediaMap = {};
                if (mediaResponse.success && mediaResponse.data) {
                    mediaResponse.data.forEach(media => {
                        if (media.media_type === 'project' && media.related_id) {
                            if (!mediaMap[media.related_id]) {
                                mediaMap[media.related_id] = [];
                            }
                            mediaMap[media.related_id].push(media);
                        }
                    });
                }
                
                // Update portfolio section
                let portfolioHtml = '';
                projectsResponse.data.forEach(project => {
                    const projectName = project.project_name || project.title || 'Project';
                    // Get first associated image or use default
                    const projectImages = mediaMap[project.id] || [];
                    const imageUrl = projectImages.length > 0 ? projectImages[0].file_path : 'images/portfolio/pos_1.png';
                    const galleryImageUrl = projectImages.length > 0 ? projectImages[0].file_path : imageUrl;
                    
                    portfolioHtml += `
                        <div class="masonry__brick">
                            <div class="item-folio">
                                <div class="item-folio__thumb">
                                    <a href="${galleryImageUrl}" class="thumb-link" title="${projectName}" data-size="1050x700">
                                        <img src="${imageUrl}" alt="${projectName}" />
                                        <span class="shadow-overlay"></span>
                                    </a>
                                </div>
                                <div class="item-folio__text">
                                    <h3 class="item-folio__title">${projectName}</h3>
                                    <p class="item-folio__cat">${project.technologies || 'Career Project'}</p>
                                </div>
                                ${project.project_link ? `<a href="${project.project_link}" class="item-folio__project-link" title="Project link"><i class="im im-link"></i></a>` : ''}
                                <div class="item-folio__caption">
                                    <p>${project.description || ''}</p>
                                </div>
                            </div>
                        </div>
                    `;
                });
                $('.masonry').html(portfolioHtml);
                
                // Reinitialize masonry
                if (typeof ssMasonryFolio === 'function') {
                    ssMasonryFolio();
                }
            }).fail(function() {
                // If media fails, still show projects without images
                let portfolioHtml = '';
                projectsResponse.data.forEach(project => {
                    const projectName = project.project_name || project.title || 'Project';
                    portfolioHtml += `
                        <div class="masonry__brick">
                            <div class="item-folio">
                                <div class="item-folio__thumb">
                                    <a href="images/portfolio/pos_1.png" class="thumb-link" title="${projectName}" data-size="1050x700">
                                        <img src="images/portfolio/pos_1.png" alt="${projectName}" />
                                        <span class="shadow-overlay"></span>
                                    </a>
                                </div>
                                <div class="item-folio__text">
                                    <h3 class="item-folio__title">${projectName}</h3>
                                    <p class="item-folio__cat">${project.technologies || 'Career Project'}</p>
                                </div>
                                ${project.project_link ? `<a href="${project.project_link}" class="item-folio__project-link" title="Project link"><i class="im im-link"></i></a>` : ''}
                                <div class="item-folio__caption">
                                    <p>${project.description || ''}</p>
                                </div>
                            </div>
                        </div>
                    `;
                });
                $('.masonry').html(portfolioHtml);
                if (typeof ssMasonryFolio === 'function') {
                    ssMasonryFolio();
                }
            });
        } else {
            // Show placeholder
            $('.masonry').html('<div class="masonry__brick"><p style="padding: 2rem; text-align: center; color: #6c6c6c;">No career projects added yet.</p></div>');
        }
    }).fail(function() {
        $('.masonry').html('<div class="masonry__brick"><p style="padding: 2rem; text-align: center; color: #6c6c6c;">Unable to load projects.</p></div>');
    });
}

function loadEducationContent() {
    $.get('api/public/education.php', function(response) {
        if (response.success && response.data && response.data.length > 0) {
            let educationHtml = '';
            response.data.forEach(item => {
                educationHtml += `
                    <article class="col-block">
                        <div class="blog-date">
                            <a href="#">${item.date_issued || ''}</a>
                        </div>
                        <h2 class="h01">
                            <a href="#">${item.title}</a>
                        </h2>
                        <p>${item.description || ''}</p>
                        <div class="blog-cat">
                            <a href="#">${item.type}</a>
                            ${item.institution ? '<a href="#">' + item.institution + '</a>' : ''}
                        </div>
                    </article>
                `;
            });
            $('.blog-list').html(educationHtml);
        } else {
            $('.blog-list').html('<article class="col-block"><p style="color: #6c6c6c;">No education or certifications added yet.</p></article>');
        }
    }).fail(function() {
        $('.blog-list').html('<article class="col-block"><p style="color: #6c6c6c;">Unable to load education information.</p></article>');
    });
}


function loadTestimonials() {
    $.get('api/public/testimonials.php', function(response) {
        if (response.success && response.data && response.data.length > 0) {
            let testimonialsHtml = '';
            response.data.forEach(testimonial => {
                testimonialsHtml += `
                    <div class="testimonials__slide">
                        ${testimonial.avatar_url ? `<img src="${testimonial.avatar_url}" alt="Author image" class="testimonials__avatar" />` : ''}
                        <p>${testimonial.content}</p>
                        <div class="testimonials__author h06">
                            ${testimonial.name}
                            ${testimonial.role || testimonial.company ? `<span>${testimonial.role || ''}${testimonial.role && testimonial.company ? ', ' : ''}${testimonial.company || ''}</span>` : ''}
                        </div>
                    </div>
                `;
            });
            $('.testimonials__slider').html(testimonialsHtml);
            
            // Reinitialize slider if it exists
            if (typeof ssSlickSlider === 'function') {
                ssSlickSlider();
            }
        } else {
            $('.testimonials__slider').html('<div class="testimonials__slide"><p style="color: rgba(255,255,255,0.5);">No testimonials added yet.</p></div>');
        }
    }).fail(function() {
        $('.testimonials__slider').html('<div class="testimonials__slide"><p style="color: rgba(255,255,255,0.5);">Unable to load testimonials.</p></div>');
    });
}

function loadStats() {
    $.get('api/public/stats.php', function(response) {
        if (response.success && response.data && response.data.length > 0) {
            let statsHtml = '';
            response.data.forEach(stat => {
                const highlightClass = (stat.is_highlighted == 1 || stat.is_highlighted === true) ? 'stats__col--highlight' : '';
                statsHtml += `
                    <div class="col-block stats__col ${highlightClass}">
                        ${(stat.is_highlighted == 1 || stat.is_highlighted === true) ? '<div class="stats__upsign"><a href="#"><i class="im im-arrow-up" aria-hidden="true"></i></a></div>' : ''}
                        <div class="stats__count">${stat.stat_value}</div>
                        <h4>${stat.stat_name}</h4>
                    </div>
                `;
            });
            $('.stats').html(statsHtml);
            
            // Reinitialize stat counter if it exists
            if (typeof ssStatCount === 'function') {
                ssStatCount();
            }
        } else {
            $('.stats').html('<div class="col-block stats__col"><div class="stats__count">0</div><h4>No statistics added yet</h4></div>');
        }
    }).fail(function() {
        $('.stats').html('<div class="col-block stats__col"><div class="stats__count">0</div><h4>Unable to load statistics</h4></div>');
    });
}
