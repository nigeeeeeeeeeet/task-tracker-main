from django.contrib.auth.mixins import UserPassesTestMixin


class UserIsOwnerMixin(UserPassesTestMixin):
    """Дозволяє доступ лише власнику (автору) завдання.

    Підключайте ПІСЛЯ LoginRequiredMixin:
        class V(LoginRequiredMixin, UserIsOwnerMixin, UpdateView)
    Тоді анонім потрапляє на логін, а залогінений не-власник отримує 403.
    """

    def test_func(self):
        return self.get_object().author_id == self.request.user.id
