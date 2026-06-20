/**
 * AIML Student Portfolio Website Scripts
 * Author: Abhiram Gogineni
 * Description: High-performance Vanilla JavaScript managing visual animations, theme logic, search filters, and page interactivity.
 */

document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================
       1. LOADER INITIALIZATION
       ========================================== */
    const hideLoader = () => {
        const loader = document.getElementById('loader-wrapper');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.visibility = 'hidden';
            }, 500);
        }
    };
    
    // Hide loader when page finishes loading completely
    window.addEventListener('load', hideLoader);
    
    // Safety timeout to guarantee loader hides even if media loading delays
    setTimeout(hideLoader, 3000);

    /* ==========================================
       2. LIGHT/DARK THEME SWITCHER
       ========================================== */
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const htmlElement = document.documentElement;
    
    // Retrieve theme state or default to system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    
    const setTheme = (theme) => {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    };

    if (savedTheme) {
        setTheme(savedTheme);
    } else {
        setTheme(prefersDark.matches ? 'dark' : 'light');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    /* ==========================================
       3. TYPING EFFECT ENGINE
       ========================================== */
    const typingTarget = document.getElementById('typing-target');
    const stringsToType = [
        "AIML Student",
        "Data Analyst",
        "Data Analytics Specialist",
        "Problem Solver"
    ];
    
    let stringIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    const runTypingEngine = () => {
        if (!typingTarget) return;

        const currentString = stringsToType[stringIndex];
        
        if (isDeleting) {
            // Remove character
            typingTarget.textContent = currentString.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Speed up deletion
        } else {
            // Add character
            typingTarget.textContent = currentString.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100; // Standard typing speed
        }

        // Logic check for full string transitions
        if (!isDeleting && charIndex === currentString.length) {
            // Pause at full word before deleting
            typingSpeed = 1500;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            stringIndex = (stringIndex + 1) % stringsToType.length;
            typingSpeed = 300; // Pause before typing next word
        }

        setTimeout(runTypingEngine, typingSpeed);
    };

    // Begin typing engine
    runTypingEngine();

    /* ==========================================
       4. SCROLL INTERACTIVITY
       ========================================== */
    const navbar = document.getElementById('navbar');
    const progressBar = document.getElementById('scroll-progress-bar');
    const backToTopBtn = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    const handleScrollEvents = () => {
        const scrollPosition = window.scrollY;
        const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        // A. Update scroll progress indicator
        if (pageHeight > 0) {
            const scrollPercent = (scrollPosition / pageHeight) * 100;
            if (progressBar) progressBar.style.width = `${scrollPercent}%`;
        }

        // B. Toggle Sticky navbar glass style
        if (navbar) {
            if (scrollPosition > 20) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // C. Toggle Back to Top button visibility
        if (backToTopBtn) {
            if (scrollPosition > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }

        // D. Active Navigation Link Highlighting on scroll
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - parseInt(getComputedStyle(htmlElement).scrollPaddingTop || 70) - 20;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    };

    window.addEventListener('scroll', handleScrollEvents);
    // Initial call to set states on load
    handleScrollEvents();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* ==========================================
       5. MOBILE NAVIGATION DRAWER
       ========================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenuWrapper = document.getElementById('nav-menu-wrapper');

    if (mobileMenuBtn && navMenuWrapper) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mobileMenuBtn.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', isOpen);
            navMenuWrapper.classList.toggle('open');
        });

        // Close menu drawer when user clicks any menu link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                navMenuWrapper.classList.remove('open');
            });
        });
    }

    /* ==========================================
       6. INTERSECTION OBSERVER FOR REVEALS & SKILLS
       ========================================== */
    // A. Scroll Reveal Entry Animations
    const revealItems = document.querySelectorAll('.reveal-item');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    revealItems.forEach(item => {
        revealObserver.observe(item);
    });

    // B. Interactive 3D Skill Hub & Radar Chart Animation
    const skillCards = document.querySelectorAll('.skill-3d-card');

    // Function to animate radar chart polygon
    const animateRadarChart = (card, targetState) => {
        const polygon = card.querySelector('.radar-area');
        if (!polygon) return;

        if (targetState === 'expand') {
            const targetPoints = polygon.getAttribute('data-points');
            if (targetPoints) {
                polygon.setAttribute('points', targetPoints);
            }
        } else {
            // Reset to center
            polygon.setAttribute('points', '60,60 60,60 60,60 60,60');
        }
    };

    // Staggered reveal observer specifically for skill badges on scroll
    const skillSectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                // Auto-expand the first category card on scroll-in for dynamic UX showcase!
                if (card.dataset.category === 'programming') {
                    setTimeout(() => {
                        card.setAttribute('aria-expanded', 'true');
                        animateRadarChart(card, 'expand');
                    }, 400);
                }
                observer.unobserve(card);
            }
        });
    }, {
        threshold: 0.25
    });

    skillCards.forEach(card => {
        skillSectionObserver.observe(card);

        // 3D Tilt Effect logic
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Calculate cursor coordinates relative to card center
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Compute rotation angles (max 10 degrees)
            const rx = -(y / (rect.height / 2)) * 10;
            const ry = (x / (rect.width / 2)) * 10;

            card.style.setProperty('--rx', `${rx}deg`);
            card.style.setProperty('--ry', `${ry}deg`);
        });

        card.addEventListener('mouseleave', () => {
            // Smoothly reset tilt angles
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
        });

        // Click Accordion Toggle
        card.addEventListener('click', (e) => {
            const isExpanded = card.getAttribute('aria-expanded') === 'true';
            
            // Toggle current card
            card.setAttribute('aria-expanded', !isExpanded ? 'true' : 'false');
            animateRadarChart(card, !isExpanded ? 'expand' : 'collapse');

            // Collapse other cards for accordion effect
            if (!isExpanded) {
                skillCards.forEach(otherCard => {
                    if (otherCard !== card && otherCard.getAttribute('aria-expanded') === 'true') {
                        otherCard.setAttribute('aria-expanded', 'false');
                        animateRadarChart(otherCard, 'collapse');
                    }
                });
            }
        });

        // Keyboard accessibility
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });

    // C. Animated Numeric Counters
    const counters = document.querySelectorAll('.counter');
    
    const countersObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseFloat(counter.getAttribute('data-target'));
                const duration = 2000; // total duration in ms
                const stepTime = 20; // frame duration in ms
                const totalSteps = duration / stepTime;
                const increment = target / totalSteps;
                let current = 0;
                let step = 0;

                const isFloat = target % 1 !== 0;

                const timer = setInterval(() => {
                    current += increment;
                    step++;
                    
                    if (step >= totalSteps) {
                        clearInterval(timer);
                        counter.textContent = isFloat ? target.toFixed(2) : Math.round(target);
                    } else {
                        counter.textContent = isFloat ? current.toFixed(2) : Math.round(current);
                    }
                }, stepTime);

                observer.unobserve(counter);
            }
        });
    }, {
        threshold: 0.5
    });

    counters.forEach(counter => {
        countersObserver.observe(counter);
    });

    /* ==========================================
       7. PROJECT SEARCH & FILTER SYSTEM
       ========================================== */
    const searchInput = document.getElementById('project-search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card-wrapper');

    const runProjectsFilter = () => {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const activeFilterBtn = document.querySelector('.filter-btn.active');
        const category = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';

        projectCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const projectTitle = card.querySelector('.project-title').textContent.toLowerCase();
            const projectDesc = card.querySelector('.project-description').textContent.toLowerCase();
            const techTags = Array.from(card.querySelectorAll('.tech-tag')).map(t => t.textContent.toLowerCase());
            
            const matchesCategory = category === 'all' || cardCategory === category;
            const matchesQuery = query === '' || 
                                 projectTitle.includes(query) || 
                                 projectDesc.includes(query) || 
                                 techTags.some(tag => tag.includes(query));

            if (matchesCategory && matchesQuery) {
                card.classList.remove('hide');
            } else {
                card.classList.add('hide');
            }
        });
    };

    // Listeners for live filtering
    if (searchInput) {
        searchInput.addEventListener('input', runProjectsFilter);
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            runProjectsFilter();
        });
    });

    /* ==========================================
       8. CONTACT FORM VALIDATION & AJAX SIMULATION
       ========================================== */
    const contactForm = document.getElementById('portfolio-contact-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const feedbackBanner = document.getElementById('form-feedback-banner');

    const formFields = {
        name: {
            el: document.getElementById('form-name'),
            error: document.getElementById('name-error'),
            validate: (val) => val.trim().length >= 2
        },
        email: {
            el: document.getElementById('form-email'),
            error: document.getElementById('email-error'),
            validate: (val) => {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(val.trim());
            }
        },
        subject: {
            el: document.getElementById('form-subject'),
            error: document.getElementById('subject-error'),
            validate: (val) => val.trim().length >= 3
        },
        message: {
            el: document.getElementById('form-message'),
            error: document.getElementById('message-error'),
            validate: (val) => val.trim().length >= 10
        }
    };

    // Toggle styling validation helper classes
    const setValidationVisual = (fieldKey, isValid) => {
        const field = formFields[fieldKey];
        const group = field.el.parentElement;
        if (isValid) {
            group.classList.remove('error');
            group.classList.add('success');
        } else {
            group.classList.remove('success');
            group.classList.add('error');
        }
    };

    // Add immediate blur validation events
    Object.keys(formFields).forEach(key => {
        const field = formFields[key];
        field.el.addEventListener('blur', () => {
            const isValid = field.validate(field.el.value);
            setValidationVisual(key, isValid);
        });
        // Clear error style immediately when user types
        field.el.addEventListener('input', () => {
            field.el.parentElement.classList.remove('error');
        });
    });

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let isFormValid = true;
            
            // Validate all fields on submit trigger
            Object.keys(formFields).forEach(key => {
                const field = formFields[key];
                const isValid = field.validate(field.el.value);
                setValidationVisual(key, isValid);
                if (!isValid) isFormValid = false;
            });

            if (!isFormValid) {
                // Focus first error element
                const firstErrorKey = Object.keys(formFields).find(key => !formFields[key].validate(formFields[key].el.value));
                if (firstErrorKey) formFields[firstErrorKey].el.focus();
                return;
            }

            // Lock Form submit during request process
            formSubmitBtn.disabled = true;
            const originalBtnHtml = formSubmitBtn.innerHTML;
            formSubmitBtn.innerHTML = `<span>Sending...</span><svg class="loader-svg spinner-inline" viewBox="0 0 100 100" width="16" height="16"><circle cx="50" cy="50" r="40" stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none" /></svg>`;
            
            // Apply inline style for simple spinner animation if required
            const spinner = formSubmitBtn.querySelector('.spinner-inline');
            if (spinner) {
                spinner.style.animation = 'loadingRing 1s linear infinite';
            }

            // Simulate AJAX HTTP POST Request (1.5 seconds latency)
            setTimeout(() => {
                // Reset Submit btn
                formSubmitBtn.disabled = false;
                formSubmitBtn.innerHTML = originalBtnHtml;

                // Display success messaging banner
                if (feedbackBanner) {
                    feedbackBanner.className = 'form-feedback-banner success';
                    feedbackBanner.textContent = `Thank you, ${formFields.name.el.value.trim()}! Your message has been sent successfully. Abhiram will contact you soon.`;
                    
                    // Hide success banner after 5 seconds
                    setTimeout(() => {
                        feedbackBanner.style.display = 'none';
                    }, 6000);
                }

                // Reset inputs and styles
                contactForm.reset();
                Object.keys(formFields).forEach(key => {
                    formFields[key].el.parentElement.classList.remove('success', 'error');
                });

            }, 1500);
        });
    }

    /* ==========================================
       9. RECRUITER-FRIENDLY RESUME DOWNLOAD INTERACTION
       ========================================== */
    const downloadResumeBtn = document.getElementById('download-resume-btn');
    
    if (downloadResumeBtn) {
        downloadResumeBtn.addEventListener('click', (e) => {
            // Since we do not have a pre-existing physical PDF file, let's dynamically 
            // generate a beautiful text summary resume and download it on click.
            e.preventDefault();
            
            const resumeContent = `===========================================================
GOGINENI ABHIRAM - B.Tech AIML Student & Data Analyst Resume
===========================================================
Email: abhiramgogineni437@gmail.com
Phone: +91 97045 09845
LinkedIn: linkedin.com/in/abhiram
GitHub: github.com/abhiram
Location: Guntur, Andhra Pradesh, India

-----------------------------------------------------------
CAREER OBJECTIVE
-----------------------------------------------------------
Dedicated B.Tech AIML student specializing in Data Analytics with Python and SQL. Passionate about cleaning datasets, conducting exploratory analysis, building interactive dashboards, and seeking the Cognizant GenC Data Analyst role to deliver business intelligence insights.

-----------------------------------------------------------
ACADEMIC BACKGROUND
-----------------------------------------------------------
* Undergraduate Program:
  B.Tech in Artificial Intelligence & Machine Learning
  Narasaraopeta Engineering College, Affiliated to JNTU Kakinada (2023 - 2027)
  Cumulative GPA: 8.8 / 10.0

-----------------------------------------------------------
TECHNICAL EXPERTISE
-----------------------------------------------------------
* Programming Languages: Python, SQL
* Data Analytics: Data Cleaning, EDA (Exploratory Data Analysis), Statistical Analysis, Reporting
* Tools & Platforms: Power BI, MS Excel, Jupyter Notebook, Git & GitHub
* Core Competencies: Problem-solving, Data Visualization, Business Understanding

-----------------------------------------------------------
PROJECTS DEVELOPMENT
-----------------------------------------------------------
1. Sales Data Analysis Dashboard
   Conducted data cleaning, EDA, and customer profiling on 50K+ sales records using Python to uncover buying patterns and seasonal trends.
   Tech: Python, Pandas, Matplotlib, Jupyter Notebook.

2. Employee Attrition Analysis
   Designed an interactive Power BI dashboard highlighting critical HR attrition KPIs, department tenure trends, and demographic factors.
   Tech: Power BI, MS Excel, Data Modeling.

3. Movie Database Insight Extraction
   Wrote optimized SQL queries with joins, groupings, and filters to extract box office and rating trends from a 10K+ movies dataset.
   Tech: SQL, Database Joins, Query Optimization.

-----------------------------------------------------------
KEY ACHIEVEMENTS
-----------------------------------------------------------
* Top performer in academic analytics and database mini-projects.
* Completed multiple end-to-end dataset cleaning and exploratory reporting portfolios.
* Recognized for strong analytical thinking and dashboard speed in college hackathons.

-----------------------------------------------------------
CERTIFICATIONS
-----------------------------------------------------------
* Google Data Analytics Professional Certificate – Coursera
* Python for Data Science – Udemy/Coursera
* SQL for Data Analysis – HackerRank/Coursera

===========================================================
Downloaded from Gogineni Abhiram's Portfolio Website.
===========================================================`;

            // Create blob and trigger browser download file action
            const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            
            const tempLink = document.createElement('a');
            tempLink.href = url;
            tempLink.download = 'Abhiram_Gogineni_Resume.txt';
            document.body.appendChild(tempLink);
            tempLink.click();
            
            // Clean up temporary variables
            document.body.removeChild(tempLink);
            URL.revokeObjectURL(url);
        });
    }

});
