from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.contrib.auth import get_user_model

User = get_user_model()


class MySocialAccountAdapter(DefaultSocialAccountAdapter):

    def pre_social_login(self, request, sociallogin):

        # -------------------------------------------------
        # 1. Social account already connected
        # -------------------------------------------------
        if sociallogin.is_existing:
            return

        # -------------------------------------------------
        # 2. Get email from provider
        # -------------------------------------------------
        email = sociallogin.account.extra_data.get("email")

        if not email:
            return

        email = email.lower().strip()

        # -------------------------------------------------
        # 3. Find existing MailerPro user by email
        # -------------------------------------------------
        try:
            user = User.objects.get(email__iexact=email)

        except User.DoesNotExist:
            # No existing MailerPro account.
            # Let allauth create a new account.
            return

        # -------------------------------------------------
        # 4. Existing MailerPro account found
        # -------------------------------------------------
        #
        # Connect this Google/GitHub account to the
        # existing MailerPro user.
        #
        sociallogin.connect(request, user)