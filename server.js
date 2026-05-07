const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors'); // Для обработки CORS запросов

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors()); // Разрешить CORS запросы со всех источников (для разработки)

// Настройка Nodemailer (замените на свои данные)
const transporter = nodemailer.createTransport({
    service: 'gmail', // Или другой сервис, например, 'Outlook', 'Yahoo'
    auth: {
        user: 'alekskobelev@gmail.com', // Ваш email
        pass: 'zlpb wnyi aacj jnqq' // Ваш пароль приложения (не обычный пароль от аккаунта)
    }
});

// Маршрут для обработки отправки формы
app.post('/send-email', (req, res) => {
    const { name, email, company, message } = req.body;
    const mailOptions = {
        from: 'alekskobelev@gmail.com', // От кого
        to: 'alekskobelev@gmail.com', // Куда отправлять письма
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
            console.error('Ошибка при отправке письма:', error);
            res.status(500).send('Ошибка при отправке запроса.');
        } else {
            console.log('Письмо отправлено:', info.response);
            res.status(200).send('Ваш запрос успешно отправлен!');
        }
    });
});

app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});