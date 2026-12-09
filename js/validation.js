/**
 * validation.js
 * التحقق من صحة مدخلات النماذج وضغط الصور المرفوعة بأمان لحماية LocalStorage.
 */
const ValidationModule = (() => {
  const MAX_FILE_MB = 5;

  function validateItemForm(data) {
    const errors = {};
    if (!data.title || data.title.trim().length < 4) {
      errors.itemTitle = 'يرجى إدخال اسم واضح للغرض (4 أحرف على الأقل).';
    }
    if (!data.category) {
      errors.itemCategory = 'يرجى اختيار تصنيف الغرض.';
    }
    if (!data.condition) {
      errors.itemCondition = 'يرجى تحديد حالة الغرض.';
    }
    if (!data.listingType) {
      errors.itemType = 'يرجى اختيار نوع العرض.';
    }
    if (!data.description || data.description.trim().length < 12) {
      errors.itemDescription = 'يرجى كتابة وصف مفصل لا يقل عن 12 حرفاً.';
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject('الملف المختار ليس صورة صالحة.');
        return;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        reject(`حجم الصورة كبير جداً. الحد الأقصى هو ${MAX_FILE_MB} ميجابايت.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 520;
          const scale = Math.min(1, MAX_WIDTH / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = () => reject('تعذر معالجة الصورة.');
        img.src = event.target.result;
      };
      reader.onerror = () => reject('حدث خطأ أثناء قراءة الملف.');
      reader.readAsDataURL(file);
    });
  }

  return {
    validateItemForm,
    compressImage
  };
})();
