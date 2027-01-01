import asyncio
from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart, CommandObject
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton

BOT_TOKEN = "9222981366:AAFFdkT9b9WqjXsQUhjriTW0MslhNVCSnio"
SUPPORT_URL = "[https://t.me/Alex_sin_dolor](https://t.me/Alex_sin_dolor)"

# База программ: ключ должен совпадать с тем, что после ?start= на сайте
PROGRAMS = {
    "clipboard": {
        "title": "⚡ ASD Cyber Clipboard v1.0 (Windows)",
        "desc": (
            "Выезжающая боковая панель, которая расширяет ваш экран.\n\n"
            "• Режим 1: Буфер обмена + фото с закреплением\n"
            "• Режим 2: Программируемые сниппеты по категориям\n"
            "• Лёгкая и 100% автономная (без облака и подписок)"
        ),
        "price": "Укажите цену (или Бесплатно)",
        "sha256": "ВСТАВЬТЕ_ВАШ_SHA256",
        "download_url": "https://github.com/aferin500/asd-site/releases/download/cyber-clipboard-v1.0/ASD_Cyber_Clipboard_Setup.exe",
    },
    "nutri": {
        "title": "🥗 ASD Nutri v1.0 (Android / Windows)",
        "desc": "Мобильный трекер питания. Работает 100% локально.",
        "price": "1 500 ₽",
        "sha256": "ВСТАВЬТЕ_ВАШ_SHA256",
        "download_url": "",  # Если ссылки ещё нет — кнопка скачивания не покажется
    },
}

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


@dp.message(CommandStart(deep_link=True))
async def start_with_program(message: types.Message, command: CommandObject):
    prog_id = (command.args or "").strip().lower()
    prog = PROGRAMS.get(prog_id)

    if not prog:
        await message.answer(
            "Программа не найдена. Выберите её на сайте и нажмите «Купить в Telegram»."
        )
        return

    text = (
        f"<b>{prog['title']}</b>\n\n"
        f"{prog['desc']}\n\n"
        f"💰 <b>Цена:</b> {prog['price']}\n"
        f"🔐 <b>SHA-256:</b> <code>{prog['sha256']}</code>"
    )

    buttons = []
    if prog.get("download_url"):
        buttons.append(
            [InlineKeyboardButton(text="📥 Скачать установщик", url=prog["download_url"])]
        )
    buttons.append(
        [InlineKeyboardButton(text="🔑 Купить ключ / Написать автору", url=SUPPORT_URL)]
    )

    await message.answer(
        text,
        parse_mode="HTML",
        reply_markup=InlineKeyboardMarkup(inline_keyboard=buttons),
    )


@dp.message(CommandStart())
async def start_plain(message: types.Message):
    # Если пользователь открыл бота напрямую без ссылки с сайта
    await message.answer(
        "Привет! Это бот выдачи программ <b>ASD Software</b>.\n"
        "Перейдите на сайт, выберите нужную программу и нажмите кнопку перехода в Telegram.",
        parse_mode="HTML",
        reply_markup=InlineKeyboardMarkup(
            inline_keyboard=[
                [InlineKeyboardButton(text="🌐 Открыть сайт", url="https://aferin500.github.io/asd-site/")],
                [InlineKeyboardButton(text="💬 Поддержка", url=SUPPORT_URL)],
            ]
        ),
    )


async def main():
    print("Бот запущен...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
