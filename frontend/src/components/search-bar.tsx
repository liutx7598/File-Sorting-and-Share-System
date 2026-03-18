import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Button, InputAdornment, Stack, TextField } from '@mui/material';

export function SearchBar({
  value,
  placeholder,
  buttonLabel = '搜索',
  onChange,
  onSubmit,
}: {
  value: string;
  placeholder: string;
  buttonLabel?: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
      <TextField
        fullWidth
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            onSubmit();
          }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon />
            </InputAdornment>
          ),
        }}
      />
      <Button variant="contained" onClick={onSubmit} sx={{ minWidth: 120 }}>
        {buttonLabel}
      </Button>
    </Stack>
  );
}
