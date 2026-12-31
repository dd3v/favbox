import { computed, ref } from 'vue';
import { isIconUrl, isLogoSize } from '@/services/cover';

export default (props) => {
  const rejected = ref(false);
  const hasCover = computed(() => Boolean(props.bookmark.image) && !rejected.value && !isIconUrl(props.bookmark));
  const reject = () => { rejected.value = true; };
  const onLoad = ({ target }) => {
    if (isLogoSize(target.naturalWidth, target.naturalHeight)) reject();
  };

  return { hasCover, reject, onLoad };
};
