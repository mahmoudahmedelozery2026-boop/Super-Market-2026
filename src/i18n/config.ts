import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "Dashboard": "Dashboard",
      "POS": "POS",
      "Products": "Products",
      "Suppliers": "Suppliers",
      "Logout": "Logout",
      "Welcome": "Welcome",
      "Daily Sales": "Daily Sales",
      "Monthly Sales": "Monthly Sales",
      "Search Product": "Search Product (Barcode/Name)",
      "Total": "Total",
      "Checkout": "Checkout",
      "Stock": "Stock",
      "Price": "Price",
      "Add": "Add",
      "Edit": "Edit",
      "Delete": "Delete",
      "Save": "Save",
      "Cancel": "Cancel",
      "Name": "Name",
      "Barcode": "Barcode",
      "Category": "Category",
      "Cost": "Cost",
      "Login": "Login",
      "Contact": "Contact",
      "Balance": "Balance",
      "Action": "Action",
      "Purchases": "Purchases",
      "Date": "Date",
      "Amount": "Amount",
      "Details": "Details",
      "Add Purchase": "Add Purchase",
      "Download Invoice": "Download PDF",
      "Print Invoice": "Print Invoice",
      "Access Denied": "Access Denied"
    }
  },
  ar: {
    translation: {
      "Dashboard": "لوحة التحكم",
      "POS": "نقطة البيع",
      "Products": "المنتجات",
      "Suppliers": "الموردين",
      "Logout": "تسجيل خروج",
      "Welcome": "مرحباً",
      "Daily Sales": "مبيعات اليوم",
      "Monthly Sales": "مبيعات الشهر",
      "Search Product": "بحث منتج (باركود/اسم)",
      "Total": "الإجمالي",
      "Checkout": "دفع",
      "Stock": "المخزون",
      "Price": "السعر",
      "Add": "إضافة",
      "Edit": "تعديل",
      "Delete": "حذف",
      "Save": "حفظ",
      "Cancel": "إلغاء",
      "Name": "الاسم",
      "Barcode": "باركود",
      "Category": "الفئة",
      "Cost": "التكلفة",
      "Login": "دخول",
      "Contact": "للتواصل",
      "Balance": "الرصيد",
      "Action": "إجراء",
      "Purchases": "المشتريات",
      "Date": "التاريخ",
      "Amount": "المبلغ",
      "Details": "التفاصيل",
      "Add Purchase": "إضافة عملية شراء",
      "Download Invoice": "تحميل فاتورة PDF",
      "Print Invoice": "طباعة الفاتورة",
      "Access Denied": "غير مصرح"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", 
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;