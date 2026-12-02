from enum import StrEnum


class ActionType(StrEnum):
    Login = "login"
    Logout = "logout"
    Add_user = "add_user"
    Update_user = "update_user"
    Delete_user = "delete_user"
    Send_welcome_email = "send_welcome_email"
