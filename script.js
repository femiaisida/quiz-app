let currentScreen = 'main-menu';
        let currentQuiz = null;
        let currentQuestionIndex = -1;
        let score = 0;
        let missedQuestions = [];
        let answerCount = 0;
        let builderQuiz = { title: '', category: 'General', questions: [] };
        let timer = null;
        let timeLeft = 30;
        let userAnswers = [];

        const defaultQuiz = {
            id: 'default_manchester_united',
            title: 'Manchester United Football Quiz',
            category: 'Sports',
            questions: [
                {
                    question: "In which year was Manchester United Football Club founded?",
                    answers: [
                        { text: "1902", correct: false },
                        { text: "1878", correct: true },
                        { text: "1892", correct: false },
                        { text: "1910", correct: false }
                    ]
                },
                {
                    question: "What is the name of Manchester United's home stadium?",
                    answers: [
                        { text: "Old Trafford", correct: true },
                        { text: "Anfield", correct: false },
                        { text: "Etihad Stadium", correct: false },
                        { text: "Stamford Bridge", correct: false }
                    ]
                },
                {
                    question: "Who is Manchester United's all-time leading goal scorer?",
                    answers: [
                        { text: "Wayne Rooney", correct: true },
                        { text: "Sir Bobby Charlton", correct: false },
                        { text: "George Best", correct: false },
                        { text: "Eric Cantona", correct: false }
                    ]
                },
                {
                    question: "How many times has Manchester United won the Premier League?",
                    answers: [
                        { text: "20", correct: true },
                        { text: "18", correct: false },
                        { text: "22", correct: false },
                        { text: "15", correct: false }
                    ]
                },
                {
                    question: "Who was the manager of Manchester United during their treble-winning season in 1998-1999?",
                    answers: [
                        { text: "Sir Alex Ferguson", correct: true },
                        { text: "David Moyes", correct: false },
                        { text: "Louis van Gaal", correct: false },
                        { text: "Jose Mourinho", correct: false }
                    ]
                }
            ],
            created: new Date().toISOString(),
            isDefault: true
        };

        function showScreen(screenName) {
            document.querySelectorAll('.container > div').forEach(div => {
                if (div.id !== 'app-title') {
                    div.classList.add('hide');
                }
            });
            
            const screen = document.getElementById(screenName);
            if (screen) {
                screen.classList.remove('hide');
                currentScreen = screenName;
            }
        }

        function showMainMenu() {
            showScreen('main-menu');
        }

        function showQuizSelection() {
            showScreen('quiz-selection');
            loadAvailableQuizzes();
        }

        function showQuizBuilder() {
            showScreen('quiz-builder');
            initializeBuilderForm();
        }

        function showQuizManagement() {
            showScreen('quiz-management');
            loadQuizManagement();
        }

        function showHistory() {
            showScreen('history-screen');
            loadHistoryScreen();
        }

        function loadAvailableQuizzes() {
            const savedQuizzes = getSavedQuizzes();
            const allQuizzes = [defaultQuiz, ...savedQuizzes];
            displayQuizzes(allQuizzes);
        }

        function displayQuizzes(quizzes) {
            const container = document.getElementById('available-quizzes');
            container.innerHTML = '';

            if (quizzes.length === 0) {
                container.innerHTML = '<p style="color: white; text-align: center;">No quizzes available. Create your first quiz!</p>';
                return;
            }

            quizzes.forEach(quiz => {
                const card = document.createElement('div');
                card.className = 'quiz-card';
                card.innerHTML = `
                    <h3>${quiz.title}</h3>
                    <p><strong>Category:</strong> ${quiz.category}</p>
                    <p><strong>Questions:</strong> ${quiz.questions.length}</p>
                    <p><strong>Created:</strong> ${new Date(quiz.created).toLocaleDateString()}</p>
                    <div class="quiz-actions">
                        <button onclick="startQuiz('${quiz.id}')">Start Quiz</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        function filterQuizzesByCategory() {
            const category = document.getElementById('category-filter').value;
            const savedQuizzes = getSavedQuizzes();
            let allQuizzes = [defaultQuiz, ...savedQuizzes];

            if (category !== 'all') {
                allQuizzes = allQuizzes.filter(quiz => quiz.category === category);
            }

            displayQuizzes(allQuizzes);
        }

        function initializeBuilderForm() {
            document.getElementById('answers-container').innerHTML = '';
            answerCount = 0;
            builderQuiz = { title: '', category: 'General', questions: [] };
            
            for (let i = 0; i < 4; i++) {
                addAnswerOption();
            }
            updateBuilderQuestionsDisplay();
        }

        function addAnswerOption() {
            const container = document.getElementById('answers-container');
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-group';
            answerDiv.innerHTML = `
                <div class="answer-input">
                    <input type="radio" name="correct-answer" value="${answerCount}" title="Mark as correct answer">
                    <input type="text" placeholder="Answer option..." class="answer-text">
                    <button type="button" class="remove-btn" onclick="removeAnswer(this)" ${answerCount < 2 ? 'disabled' : ''}>Remove</button>
                </div>
            `;
            container.appendChild(answerDiv);
            answerCount++;
        }

        function removeAnswer(button) {
            const container = document.getElementById('answers-container');
            if (container.children.length > 2) {
                button.closest('.answer-group').remove();
            }
        }

        function addQuestion() {
            const questionText = document.getElementById('question-text').value.trim();
            const answerElements = document.querySelectorAll('.answer-text');
            const correctAnswerRadio = document.querySelector('input[name="correct-answer"]:checked');

            if (!validateQuestion(questionText, answerElements, correctAnswerRadio)) {
                return;
            }

            const answers = [];
            answerElements.forEach((input, index) => {
                const text = input.value.trim();
                if (text) {
                    answers.push({
                        text: text,
                        correct: correctAnswerRadio && correctAnswerRadio.value == index
                    });
                }
            });

            builderQuiz.questions.push({
                question: questionText,
                answers: shuffleAnswers(answers)
            });

            updateBuilderQuestionsDisplay();
            clearBuilderQuestionForm();
        }

        function validateQuestion(questionText, answerElements, correctAnswerRadio) {
            if (!questionText) {
                alert('Please enter a question');
                return false;
            }

            const validAnswers = Array.from(answerElements).filter(input => input.value.trim());
            if (validAnswers.length < 2) {
                alert('Please provide at least 2 answer options');
                return false;
            }

            if (!correctAnswerRadio) {
                alert('Please mark one answer as correct');
                return false;
            }

            return true;
        }

        function updateBuilderQuestionsDisplay() {
            const display = document.getElementById('questions-display');
            const count = document.getElementById('question-count');
            
            count.textContent = builderQuiz.questions.length;
            display.innerHTML = '';

            builderQuiz.questions.forEach((q, index) => {
                const div = document.createElement('div');
                div.className = 'question-item';
                div.innerHTML = `
                    <strong>Q${index + 1}:</strong> ${q.question}<br>
                    <small>Answers: ${q.answers.map(a => `${a.text}${a.correct ? ' ✓' : ''}`).join(', ')}</small>
                    <button onclick="removeBuilderQuestion(${index})" class="remove-btn" style="float: right; margin-top: 5px;">Remove</button>
                `;
                display.appendChild(div);
            });
        }

        function removeBuilderQuestion(index) {
            builderQuiz.questions.splice(index, 1);
            updateBuilderQuestionsDisplay();
        }

        function clearBuilderQuestionForm() {
            document.getElementById('question-text').value = '';
            document.querySelectorAll('.answer-text').forEach(input => input.value = '');
            document.querySelectorAll('input[name="correct-answer"]').forEach(radio => radio.checked = false);
        }

        function clearBuilderForm() {
            clearBuilderQuestionForm();
            builderQuiz.questions = [];
            document.getElementById('quiz-title').value = '';
            document.getElementById('quiz-category').value = 'General';
            updateBuilderQuestionsDisplay();
        }

        function saveQuiz() {
            const title = document.getElementById('quiz-title').value.trim();
            const category = document.getElementById('quiz-category').value;

            if (!title) {
                alert('Please enter a quiz title');
                return;
            }

            if (builderQuiz.questions.length === 0) {
                alert('Please add at least one question');
                return;
            }

            const quizToSave = {
                id: 'quiz_' + Date.now(),
                title: title,
                category: category,
                questions: [...builderQuiz.questions],
                created: new Date().toISOString()
            };

            const savedQuizzes = getSavedQuizzes();
            savedQuizzes.push(quizToSave);
            localStorage.setItem('customQuizzes', JSON.stringify(savedQuizzes));

            alert(`Quiz "${title}" saved successfully!\nQuestions: ${builderQuiz.questions.length}\nCategory: ${category}`);
            clearBuilderForm();
        }

        function loadQuizManagement() {
            const savedQuizzes = getSavedQuizzes();
            const container = document.getElementById('quiz-management-list');
            container.innerHTML = '';

            if (savedQuizzes.length === 0) {
                container.innerHTML = '<p style="color: white; text-align: center;">No custom quizzes created yet.</p>';
                return;
            }

            savedQuizzes.forEach(quiz => {
                const card = document.createElement('div');
                card.className = 'quiz-card';
                card.innerHTML = `
                    <h3>${quiz.title}</h3>
                    <p><strong>Category:</strong> ${quiz.category}</p>
                    <p><strong>Questions:</strong> ${quiz.questions.length}</p>
                    <p><strong>Created:</strong> ${new Date(quiz.created).toLocaleDateString()}</p>
                    <div class="quiz-actions">
                        <button onclick="editQuiz('${quiz.id}')">Edit</button>
                        <button onclick="duplicateQuiz('${quiz.id}')">Duplicate</button>
                        <button onclick="deleteQuiz('${quiz.id}')" class="remove-btn">Delete</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        function editQuiz(quizId) {
            const quiz = getQuizById(quizId);
            if (!quiz) return;

            builderQuiz = { ...quiz, questions: [...quiz.questions] };
            document.getElementById('quiz-title').value = quiz.title;
            document.getElementById('quiz-category').value = quiz.category;
            updateBuilderQuestionsDisplay();

            deleteQuiz(quizId, false);
            showQuizBuilder();
        }

        function duplicateQuiz(quizId) {
            const quiz = getQuizById(quizId);
            if (!quiz) return;

            const duplicate = {
                ...quiz,
                id: 'quiz_' + Date.now(),
                title: quiz.title + ' (Copy)',
                created: new Date().toISOString()
            };

            const savedQuizzes = getSavedQuizzes();
            savedQuizzes.push(duplicate);
            localStorage.setItem('customQuizzes', JSON.stringify(savedQuizzes));
            loadQuizManagement();
        }

        function deleteQuiz(quizId, confirm = true) {
            if (confirm && !window.confirm('Are you sure you want to delete this quiz?')) {
                return;
            }

            const savedQuizzes = getSavedQuizzes();
            const filteredQuizzes = savedQuizzes.filter(quiz => quiz.id !== quizId);
            localStorage.setItem('customQuizzes', JSON.stringify(filteredQuizzes));
            
            if (confirm) {
                loadQuizManagement();
            }
        }

        function validateImportedQuiz(quiz) {
            return quiz.title && quiz.category && Array.isArray(quiz.questions) && 
                   quiz.questions.length > 0 && quiz.questions.every(q => 
                       q.question && Array.isArray(q.answers) && q.answers.length >= 2
                   );
        }

        function startQuiz(quizId) {
            currentQuiz = getQuizById(quizId);
            if (!currentQuiz) {
                alert('Quiz not found');
                return;
            }

            currentQuestionIndex = -1;
            score = 0;
            missedQuestions = [];
            userAnswers = [];
            
            showScreen('quiz-screen');
            document.getElementById('next-btn').textContent = 'Start Quiz';
            document.getElementById('next-btn').style.display = 'block';
            document.getElementById('question').innerHTML = `Ready to start: ${currentQuiz.title}`;
            document.getElementById('answers').innerHTML = '';
            document.getElementById('question-counter').innerHTML = '';
            document.getElementById('timer').innerHTML = '';
        }

        function startTimer() {
            timeLeft = 30;
            const timerEl = document.getElementById('timer');
            timerEl.innerHTML = `Time: ${timeLeft}s`;
            timerEl.className = '';
            
            timer = setInterval(() => {
                timeLeft--;
                timerEl.innerHTML = `Time: ${timeLeft}s`;
                
                if (timeLeft <= 10 && timeLeft > 5) {
                    timerEl.className = 'warning';
                } else if (timeLeft <= 5) {
                    timerEl.className = 'danger';
                }
                
                if (timeLeft <= 0) {
                    clearInterval(timer);
                    handleTimeUp();
                }
            }, 1000);
        }

        function stopTimer() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        function handleTimeUp() {
            userAnswers[currentQuestionIndex] = { selectedAnswer: null, timeUp: true };
            missedQuestions.push(currentQuestionIndex);
            
            const allButtons = document.querySelectorAll('#answers button');
            allButtons.forEach(btn => {
                btn.disabled = true;
                btn.removeEventListener('click', selectAnswer);
            });
            
            document.getElementById('answers').innerHTML += '<p style="color: #f44336; font-weight: bold; text-align: center;">Time\'s up!</p>';
            document.getElementById('next-btn').style.display = 'block';
        }

        function handleNextQuestion() {
            stopTimer();
            currentQuestionIndex++;
            
            if (currentQuestionIndex >= currentQuiz.questions.length) {
                showQuizResults();
                return;
            }

            document.getElementById('next-btn').textContent = 'NEXT';
            document.getElementById('next-btn').style.display = 'none';
            
            const question = currentQuiz.questions[currentQuestionIndex];
            document.getElementById('question').innerHTML = question.question;
            document.getElementById('question-counter').innerHTML = 
                `Question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}`;
            
            const answersEl = document.getElementById('answers');
            answersEl.innerHTML = '';
            
            const shuffledAnswers = shuffleAnswers(question.answers);
            shuffledAnswers.forEach(answer => {
                const button = document.createElement('button');
                button.textContent = answer.text;
                button.dataset.correct = answer.correct;
                button.classList.add('answer-button');
                button.addEventListener('click', selectAnswer);
                answersEl.appendChild(button);
            });
            
            startTimer();
        }

        function selectAnswer(e) {
            stopTimer();
            const selectedBtn = e.target;
            const isCorrect = selectedBtn.dataset.correct === 'true';
            
            userAnswers[currentQuestionIndex] = {
                selectedAnswer: selectedBtn.textContent,
                correct: isCorrect,
                timeUp: false
            };

            if (isCorrect) {
                selectedBtn.classList.add('correct');
                score++;
            } else {
                selectedBtn.classList.add('incorrect');
                missedQuestions.push(currentQuestionIndex);
                
                const allButtons = document.querySelectorAll('#answers button');
                allButtons.forEach(btn => {
                    if (btn.dataset.correct === 'true') {
                        btn.classList.add('correct');
                    }
                });
            }

            const allButtons = document.querySelectorAll('#answers button');
            allButtons.forEach(btn => {
                btn.disabled = true;
                btn.removeEventListener('click', selectAnswer);
            });

            document.getElementById('next-btn').style.display = 'block';
        }

        function showQuizResults() {
            const questionEl = document.getElementById('question');
            const answersEl = document.getElementById('answers');
            const nextBtn = document.getElementById('next-btn');
            
            questionEl.innerHTML = '';
            answersEl.innerHTML = '';
            nextBtn.style.display = 'none';
            document.getElementById('question-counter').innerHTML = '';
            document.getElementById('timer').innerHTML = '';
            
            const percentage = Math.round((score / currentQuiz.questions.length) * 100);
            saveQuizAttempt();
            
            let message = "";
            if (percentage >= 90) {
                message = "Outstanding! You're a quiz expert!";
            } else if (percentage >= 70) {
                message = "Great job! You know your stuff!";
            } else if (percentage >= 50) {
                message = "Not bad! Try again to improve!";
            } else {
                message = "Keep studying! You'll get better!";
            }
            
            questionEl.innerHTML = `
                <div style="text-align: center; padding: 20px; color: white;">
                    <h2>Quiz Complete!</h2>
                    <h3>${currentQuiz.title}</h3>
                    <div style="font-size: 2em; margin: 20px 0;">
                        ${score}/${currentQuiz.questions.length}
                    </div>
                    <div style="font-size: 1.5em; margin: 15px 0; font-weight: bold;">
                        ${percentage}%
                    </div>
                    <div style="margin: 20px 0; font-size: 1.2em;">
                        ${message}
                    </div>
                    <div style="margin-top: 30px;">
                        <button onclick="restartCurrentQuiz()" style="margin: 5px;">Take Again</button>
                        <button onclick="showReview()" style="margin: 5px;">Review Questions</button>
                        <button onclick="showQuizSelection()" style="margin: 5px;">Choose Another Quiz</button>
                        <button onclick="showHistory()" style="margin: 5px;">View History</button>
                    </div>
                </div>
            `;
        }

        function showReview() {
            showScreen('review-screen');
            const container = document.getElementById('review-content');
            container.innerHTML = '';

            currentQuiz.questions.forEach((question, index) => {
                const userAnswer = userAnswers[index];
                const correctAnswer = question.answers.find(a => a.correct);
                
                const reviewDiv = document.createElement('div');
                reviewDiv.className = 'review-question';
                
                let statusText = '';
                if (userAnswer && userAnswer.timeUp) {
                    statusText = '<span style="color: #ff9800;">Time\'s Up</span>';
                } else if (userAnswer && userAnswer.correct) {
                    statusText = '<span style="color: #4CAF50;">Correct</span>';
                } else {
                    statusText = '<span style="color: #f44336;">Incorrect</span>';
                }
                
                reviewDiv.innerHTML = `
                    <h4>Question ${index + 1}: ${statusText}</h4>
                    <p style="font-size: 1.1em; margin-bottom: 15px;">${question.question}</p>
                `;

                question.answers.forEach(answer => {
                    const answerDiv = document.createElement('div');
                    answerDiv.className = 'review-answer';
                    answerDiv.textContent = answer.text;
                    
                    if (answer.correct) {
                        answerDiv.classList.add('correct');
                    }
                    
                    if (userAnswer && userAnswer.selectedAnswer === answer.text) {
                        answerDiv.classList.add('user-selected');
                        if (!answer.correct) {
                            answerDiv.classList.add('incorrect');
                        }
                    }
                    
                    reviewDiv.appendChild(answerDiv);
                });

                if (userAnswer && userAnswer.timeUp) {
                    const timeUpDiv = document.createElement('div');
                    timeUpDiv.style.cssText = 'margin-top: 10px; color: #ff9800; font-style: italic;';
                    timeUpDiv.textContent = 'No answer selected - time ran out';
                    reviewDiv.appendChild(timeUpDiv);
                } else if (userAnswer && userAnswer.selectedAnswer && userAnswer.selectedAnswer !== correctAnswer.text) {
                    const explanationDiv = document.createElement('div');
                    explanationDiv.style.cssText = 'margin-top: 10px; color: #ccc; font-style: italic;';
                    explanationDiv.textContent = `Your answer: ${userAnswer.selectedAnswer}`;
                    reviewDiv.appendChild(explanationDiv);
                }

                container.appendChild(reviewDiv);
            });
        }

        function restartCurrentQuiz() {
            if (currentQuiz) {
                startQuiz(currentQuiz.id);
            }
        }

        function saveQuizAttempt() {
            const attempt = {
                quizId: currentQuiz.id,
                quizTitle: currentQuiz.title,
                quizCategory: currentQuiz.category,
                score: score,
                total: currentQuiz.questions.length,
                percentage: Math.round((score / currentQuiz.questions.length) * 100),
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString(),
                missedQuestions: [...missedQuestions]
            };
            
            const history = JSON.parse(localStorage.getItem('quizHistory')) || [];
            history.unshift(attempt);
            
            if (history.length > 50) {
                history.splice(50);
            }
            
            localStorage.setItem('quizHistory', JSON.stringify(history));
        }

        function loadHistoryScreen() {
            const history = JSON.parse(localStorage.getItem('quizHistory')) || [];
            const container = document.getElementById('history-content');
            
            if (history.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 20px; color: white;">
                        <h3>No Quiz History Yet</h3>
                        <p>Take some quizzes to see your progress!</p>
                    </div>
                `;
                return;
            }

            const totalAttempts = history.length;
            const averageScore = Math.round(history.reduce((sum, h) => sum + h.percentage, 0) / totalAttempts);
            const bestScore = Math.max(...history.map(h => h.percentage));
            
            const quizStats = {};
            history.forEach(attempt => {
                if (!quizStats[attempt.quizId]) {
                    quizStats[attempt.quizId] = {
                        title: attempt.quizTitle,
                        category: attempt.quizCategory,
                        attempts: 0,
                        bestScore: 0,
                        averageScore: 0
                    };
                }
                quizStats[attempt.quizId].attempts++;
                quizStats[attempt.quizId].bestScore = Math.max(quizStats[attempt.quizId].bestScore, attempt.percentage);
            });

            Object.keys(quizStats).forEach(quizId => {
                const quizAttempts = history.filter(h => h.quizId === quizId);
                quizStats[quizId].averageScore = Math.round(
                    quizAttempts.reduce((sum, h) => sum + h.percentage, 0) / quizAttempts.length
                );
            });

            let historyHTML = `
                <div style="color: white; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h3>Overall Statistics</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin: 20px 0;">
                            <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px;">
                                <div style="font-size: 1.5em; font-weight: bold;">${totalAttempts}</div>
                                <div>Total Attempts</div>
                            </div>
                            <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px;">
                                <div style="font-size: 1.5em; font-weight: bold;">${averageScore}%</div>
                                <div>Average Score</div>
                            </div>
                            <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px;">
                                <div style="font-size: 1.5em; font-weight: bold;">${bestScore}%</div>
                                <div>Best Score</div>
                            </div>
                        </div>
                    </div>

                    <h3>Quiz Performance</h3>
                    <div class="quiz-grid" style="margin-bottom: 30px;">
            `;

            Object.values(quizStats).forEach(stats => {
                historyHTML += `
                    <div class="quiz-card">
                        <h4>${stats.title}</h4>
                        <p><strong>Category:</strong> ${stats.category}</p>
                        <p><strong>Attempts:</strong> ${stats.attempts}</p>
                        <p><strong>Best:</strong> ${stats.bestScore}% | <strong>Average:</strong> ${stats.averageScore}%</p>
                    </div>
                `;
            });

            historyHTML += `
                    </div>
                    
                    <h3>Recent Attempts</h3>
                    <div style="max-height: 300px; overflow-y: auto;">
            `;

            history.slice(0, 10).forEach((attempt, index) => {
                historyHTML += `
                    <div style="padding: 10px; margin: 5px 0; background: rgba(255,255,255,0.1); border-radius: 5px;">
                        <strong>${attempt.quizTitle}</strong> - ${attempt.date}<br>
                        Score: ${attempt.score}/${attempt.total} (${attempt.percentage}%)
                    </div>
                `;
            });

            historyHTML += `
                    </div>
                </div>
            `;

            container.innerHTML = historyHTML;
        }

        function showAnalytics() {
            const history = JSON.parse(localStorage.getItem('quizHistory')) || [];
            const container = document.getElementById('history-content');
            
            if (history.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 20px; color: white;">
                        <h3>No Analytics Data Yet</h3>
                        <p>Take some quizzes to see detailed analytics!</p>
                    </div>
                `;
                return;
            }

            const missedCount = {};
            history.forEach(attempt => {
                if (attempt.missedQuestions && Array.isArray(attempt.missedQuestions)) {
                    attempt.missedQuestions.forEach(questionIndex => {
                        const key = `${attempt.quizId}_${questionIndex}`;
                        if (!missedCount[key]) {
                            missedCount[key] = {
                                count: 0,
                                quizTitle: attempt.quizTitle,
                                questionIndex: questionIndex
                            };
                        }
                        missedCount[key].count++;
                    });
                }
            });

            const sortedMissed = Object.values(missedCount)
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            const recentTrend = history.slice(0, 10).reverse();
            const improvementTrend = recentTrend.length > 1 ? 
                recentTrend[recentTrend.length - 1].percentage - recentTrend[0].percentage : 0;

            let analyticsHTML = `
                <div style="color: white; padding: 20px;">
                    <h3>Learning Analytics</h3>
                    
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <h4>Performance Trend</h4>
                        <p>Over your last 10 attempts: 
                            ${improvementTrend > 0 ? 
                                `Improving! (+${improvementTrend.toFixed(1)}%)` : 
                                improvementTrend < 0 ? 
                                `Declining (${improvementTrend.toFixed(1)}%)` : 
                                'Stable performance'
                            }
                        </p>
                    </div>
            `;

            if (sortedMissed.length > 0) {
                analyticsHTML += `
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <h4>Most Challenging Areas</h4>
                        <p>Questions you've struggled with most:</p>
                `;

                sortedMissed.forEach((item, index) => {
                    analyticsHTML += `
                        <div style="padding: 10px; margin: 10px 0; background: rgba(255,255,255,0.1); border-radius: 5px;">
                            <strong>#${index + 1}</strong> - Missed ${item.count} times<br>
                            <em>Quiz: ${item.quizTitle} (Question ${item.questionIndex + 1})</em>
                        </div>
                    `;
                });

                analyticsHTML += '</div>';
            }

            const categoryStats = {};
            history.forEach(attempt => {
                if (!categoryStats[attempt.quizCategory]) {
                    categoryStats[attempt.quizCategory] = {
                        attempts: 0,
                        totalScore: 0
                    };
                }
                categoryStats[attempt.quizCategory].attempts++;
                categoryStats[attempt.quizCategory].totalScore += attempt.percentage;
            });

            analyticsHTML += `
                <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h4>Performance by Category</h4>
            `;

            Object.entries(categoryStats).forEach(([category, stats]) => {
                const avgScore = (stats.totalScore / stats.attempts).toFixed(1);
                analyticsHTML += `
                    <div style="padding: 8px; margin: 5px 0; background: rgba(255,255,255,0.1); border-radius: 3px;">
                        <strong>${category}:</strong> ${avgScore}% average (${stats.attempts} attempts)
                    </div>
                `;
            });

            analyticsHTML += '</div></div>';
            container.innerHTML = analyticsHTML;
        }

        function getSavedQuizzes() {
            return JSON.parse(localStorage.getItem('customQuizzes')) || [];
        }

        function getQuizById(quizId) {
            if (quizId === defaultQuiz.id) {
                return defaultQuiz;
            }
            const savedQuizzes = getSavedQuizzes();
            return savedQuizzes.find(quiz => quiz.id === quizId);
        }

        function shuffleAnswers(answers) {
            const shuffled = [...answers];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        }

        function initializeApp() {
            if (!localStorage.getItem('customQuizzes')) {
                localStorage.setItem('customQuizzes', JSON.stringify([]));
            }
            
            showMainMenu();
        }

        initializeApp();