const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config(); // Загружаем переменные окружения из .env

const app = express();
const port = 3000;

// Получаем переменные окружения. Используем значения по умолчанию для безопасности, если переменные не установлены.
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const RECIPIENT_EMAIL = process.env.RECIPIENT_EMAIL;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
// Разрешить CORS запросы.
// В продакшене замените '*' на домен вашего сайта (например, 'https://your-github-page.github.io')
// Это очень важно для безопасности!
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
}));

// Настройка Nodemailer (замените на свои данные)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    // Проверяем, что переменные окружения установлены
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    }
});

// Маршрут для обработки отправки формы
app.post('/send-email', (req, res) => {
    if (!EMAIL_USER || !EMAIL_PASS || !RECIPIENT_EMAIL) {
        console.error('Ошибка: Не настроены переменные окружения для почты.');
        return res.status(500).send('Ошибка сервера: Настройки почты неполные.');
    }

    console.log('Получен запрос на отправку письма:', req.body); // Логируем входящий запрос
    const { name, email, company, message } = req.body;

    // Базовая валидация данных формы
    if (!name || !email || !message) {
        console.error('Ошибка валидации: Отсутствуют обязательные поля.');
        return res.status(400).send('Имя, email и сообщение обязательны для заполнения.');
    }

    const mailOptions = {
        from: EMAIL_USER, // От кого
        to: RECIPIENT_EMAIL, // Куда отправлять письма
        subject: `Новый запрос с сайта от ${name}`,
        html: `
            <p><strong>Имя:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Компания:</strong> ${company || 'Не указана'}</p>
            <p><strong>Описание проекта:</strong> ${message}</p>
        `
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Ошибка Nodemailer при отправке письма:', error);
            // Отправляем более информативное сообщение об ошибке клиенту
            res.status(500).send(`Ошибка при отправке запроса: ${error.message || 'Неизвестная ошибка сервера.'}`);
        } else {
            console.log('Письмо отправлено:', info.response);
            res.status(200).send('Ваш запрос успешно отправлен!');
        }
    });
});

app.listen(port, () => {
    console.log(`Сервер Node.js запущен на http://localhost:${port}`);
    console.log('Ожидание POST-запросов на /send-email');
});