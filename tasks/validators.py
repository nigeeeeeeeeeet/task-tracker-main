from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator

IMAGES = ['jpg', 'jpeg', 'png', 'gif', 'webp']
VIDEOS = ['mp4', 'webm']
AUDIO = ['mp3', 'wav']
DOCS = ['pdf', 'txt', 'doc', 'docx', 'xls', 'xlsx', 'zip']
# HTML та SVG навмисно заборонені: вони можуть містити шкідливі скрипти
validate_extension = FileExtensionValidator(IMAGES + VIDEOS + AUDIO + DOCS)


def validate_size(file):
    if file.size > 20 * 1024 * 1024:
        raise ValidationError('Файл не може бути більшим за 20 МБ.')
