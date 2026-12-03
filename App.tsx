import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';

const quests = [
  {
    id: 'almaty-shadows',
    city: 'Алматы',
    title: 'Охота за тенями',
    minutes: 45,
    tone: 'moss',
    description: 'Найди три необычные тени и собери из снимков мини-историю.',
    emoji: '🌿',
    place: 'Улицы и парки Алматы',
  },
  {
    id: 'astana-open',
    city: 'Астана',
    title: 'Звуковая открытка',
    minutes: 30,
    tone: 'sky',
    description: 'Запиши три звука города и придумай маленькую аудиоисторию.',
    emoji: '🌆',
    place: 'Пространства Астаны',
  },
  {
    id: 'shymkent',
    city: 'Шымкент',
    title: 'Палитра района',
    minutes: 60,
    tone: 'sand',
    description:
      'Заметь пять цветов своего района и собери из них палитру прогулки.',
    emoji: '🎨',
    place: 'Улицы Шымкента',
  },
];

const cities = [
  { id: 'almaty', name: 'Алматы', latitude: 43.238949, longitude: 76.889709 },
  { id: 'astana', name: 'Астана', latitude: 51.169392, longitude: 71.449074 },
  {
    id: 'shymkent',
    name: 'Шымкент',
    latitude: 42.341684,
    longitude: 69.596793,
  },
];

const favoritesKey = 'qalaquest-favorites-v1';
const plansKey = 'qalaquest-plans-v1';

function readList(key) {
  try {
    const value = localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function Header() {
  return (
    <header className="header">
      <Link to="/" className="logo">
        QalaQuest <span>✦</span>
      </Link>
      <nav className="nav">
        <NavLink to="/" end>
          Квесты
        </NavLink>
        <NavLink to="/weather">Погода</NavLink>
        <NavLink to="/plans">Мои планы</NavLink>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-text">
        <p className="eyebrow">АЛМАТЫ · АСТАНА · ШЫМКЕНТ</p>
        <h1>
          Город начинается
          <br />с квеста
        </h1>
        <p className="hero-description">
          Найди идеи для прогулки, проверь погоду и собери свой план на
          выходные.
        </p>
        <Link to="/plans" className="hero-button">
          Создать план ↗
        </Link>
      </div>
      <div className="hero-decoration">✦</div>
    </section>
  );
}

function QuestCard({ quest, isFavorite, onToggle, onAddPlan }) {
  return (
    <article className={`quest-card quest-card--${quest.tone}`}>
      <div className="quest-emoji">{quest.emoji}</div>
      <p className="card-meta">
        {quest.city} · {quest.minutes} мин
      </p>
      <h3>{quest.title}</h3>
      <p className="card-description">{quest.description}</p>
      <p className="card-place">📍 {quest.place}</p>

      <div className="card-buttons">
        <button
          className={`button ${
            isFavorite ? 'button--active' : 'button--outline'
          }`}
          onClick={() => onToggle(quest.id)}
          aria-pressed={isFavorite}
        >
          {isFavorite ? '♥ В избранном' : '♡ В избранное'}
        </button>
        <button
          className="button button--dark"
          onClick={() => onAddPlan(quest)}
        >
          + В план
        </button>
      </div>
    </article>
  );
}

function CatalogPage({ favoriteIds, toggleFavorite, addPlan }) {
  const [search, setSearch] = useState('');
  const [filterCity, setFilterCity] = useState('all');

  const filteredQuests = quests.filter((quest) => {
    const matchesSearch = quest.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCity = filterCity === 'all' || quest.city === filterCity;
    return matchesSearch && matchesCity;
  });

  return (
    <>
      <Hero />

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ВЫБЕРИ СВОЁ ПРИКЛЮЧЕНИЕ</p>
            <h2>Каталог квестов</h2>
          </div>
          <p className="count">Избранное · {favoriteIds.length}</p>
        </div>

        <div className="filters">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск квеста..."
          />
          <select
            value={filterCity}
            onChange={(event) => setFilterCity(event.target.value)}
          >
            <option value="all">Все города</option>
            {cities.map((city) => (
              <option key={city.id} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        <div className="quest-grid">
          {filteredQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              isFavorite={favoriteIds.includes(quest.id)}
              onToggle={toggleFavorite}
              onAddPlan={addPlan}
            />
          ))}
        </div>

        {filteredQuests.length === 0 && (
          <p className="empty">Квесты не найдены. Попробуй другой запрос.</p>
        )}
      </section>
    </>
  );
}

function WeatherPage() {
  const [cityId, setCityId] = useState('almaty');
  const [source, setSource] = useState('live');
  const [request, setRequest] = useState({ status: 'idle', data: null });

  const city = cities.find((item) => item.id === cityId);

  function getDemoWeather() {
    const demo = {
      almaty: {
        temperature_2m: 18,
        wind_speed_10m: 10,
        time: 'Учебные данные',
      },
      astana: {
        temperature_2m: 12,
        wind_speed_10m: 19,
        time: 'Учебные данные',
      },
      shymkent: {
        temperature_2m: 24,
        wind_speed_10m: 8,
        time: 'Учебные данные',
      },
    };
    return demo[cityId];
  }

  async function handleLoad() {
    setRequest({ status: 'loading', data: null });

    try {
      let data;

      if (source === 'demo') {
        await new Promise((resolve) => setTimeout(resolve, 500));
        data = getDemoWeather();
      } else {
        const params = new URLSearchParams({
          latitude: city.latitude,
          longitude: city.longitude,
          current: 'temperature_2m,wind_speed_10m',
          timezone: 'auto',
        });

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          { signal: AbortSignal.timeout(8000) }
        );

        if (!response.ok) throw new Error('Ошибка HTTP ' + response.status);

        const json = await response.json();
        data = json.current;

        if (
          typeof data?.temperature_2m !== 'number' ||
          typeof data?.wind_speed_10m !== 'number'
        ) {
          throw new Error('Некорректный ответ');
        }
      }

      setRequest({ status: 'success', data });
    } catch {
      setRequest({ status: 'error', data: null });
    }
  }

  return (
    <section className="section weather-section">
      <p className="eyebrow">ПЛАНИРУЙ С УМОМ</p>
      <h2>Погода в городе</h2>
      <p className="section-description">
        Узнай, какая погода будет во время твоей прогулки.
      </p>

      <div className="weather-panel">
        <label htmlFor="weather-city">Город</label>
        <select
          id="weather-city"
          value={cityId}
          onChange={(event) => {
            setCityId(event.target.value);
            setRequest({ status: 'idle', data: null });
          }}
        >
          {cities.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <label htmlFor="weather-source">Источник данных</label>
        <select
          id="weather-source"
          value={source}
          onChange={(event) => {
            setSource(event.target.value);
            setRequest({ status: 'idle', data: null });
          }}
        >
          <option value="live">Open-Meteo (живые данные)</option>
          <option value="demo">Учебные данные</option>
        </select>

        <button
          className="button button--dark weather-button"
          onClick={handleLoad}
          disabled={request.status === 'loading'}
        >
          {request.status === 'loading' ? 'Загружаем...' : 'Проверить погоду'}
        </button>

        {request.status === 'idle' && (
          <p className="weather-message">Выбери город и нажми кнопку.</p>
        )}

        {request.status === 'loading' && (
          <p className="weather-message">Загружаем погоду…</p>
        )}

        {request.status === 'error' && (
          <div className="error-message">
            <p>Не удалось получить погоду. Проверь соединение.</p>
            <button className="button button--outline" onClick={handleLoad}>
              Повторить запрос
            </button>
          </div>
        )}

        {request.status === 'success' && (
          <div className="weather-result">
            <p className="weather-city">{city.name}</p>
            <div className="weather-values">
              <div>
                <span className="weather-icon">☀</span>
                <strong>{request.data.temperature_2m}°C</strong>
                <small>Температура</small>
              </div>
              <div>
                <span className="weather-icon">♧</span>
                <strong>{request.data.wind_speed_10m} км/ч</strong>
                <small>Скорость ветра</small>
              </div>
            </div>
            <p className="weather-message">
              {source === 'demo' ? 'Учебные данные' : 'Open-Meteo'}
            </p>
            {request.data.time && <small>{request.data.time}</small>}
          </div>
        )}
      </div>
    </section>
  );
}

function PlanForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [cityId, setCityId] = useState('almaty');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 60) {
      setError('Введи название из 3–60 символов.');
      return;
    }

    onAdd(cleanTitle, cityId);
    setTitle('');
    setError('');
  }

  return (
    <form className="plan-form" onSubmit={handleSubmit}>
      <label htmlFor="plan-title">Название плана</label>
      <input
        id="plan-title"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          setError('');
        }}
        placeholder="Например, прогулка в выходные"
      />

      <label htmlFor="plan-city">Город</label>
      <select
        value={cityId}
        onChange={(event) => setCityId(event.target.value)}
      >
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>

      {error && <p className="form-error">{error}</p>}

      <button className="button button--dark" type="submit">
        Добавить план +
      </button>
    </form>
  );
}

function PlanList({ plans, onRemove }) {
  if (plans.length === 0) {
    return (
      <p className="empty">Планов пока нет. Добавь своё первое приключение!</p>
    );
  }

  return (
    <ul className="plan-list">
      {plans.map((plan) => (
        <li key={plan.id} className="plan-item">
          <div>
            <h3>{plan.title}</h3>
            <p>
              {cities.find((city) => city.id === plan.cityId)?.name || 'Город'}
            </p>
          </div>
          <button
            className="remove-button"
            onClick={() => onRemove(plan.id)}
            aria-label={`Удалить ${plan.title}`}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

function PlansPage({
  plans,
  addPlan,
  removePlan,
  favoriteIds,
  toggleFavorite,
}) {
  const favoriteQuests = quests.filter((quest) =>
    favoriteIds.includes(quest.id)
  );

  return (
    <section className="section plans-section">
      <p className="eyebrow">ТВОИ ИДЕИ И ПРИКЛЮЧЕНИЯ</p>
      <h2>Мои планы</h2>

      <div className="panel">
        <h3>Создать новый план</h3>
        <PlanForm onAdd={addPlan} />
      </div>

      <div className="panel">
        <h3>
          Список планов <span className="count">{plans.length}</span>
        </h3>
        <PlanList plans={plans} onRemove={removePlan} />
      </div>

      <div className="panel">
        <h3>Избранные квесты</h3>
        {favoriteQuests.length === 0 ? (
          <p className="empty">Пока нет избранных квестов.</p>
        ) : (
          <div className="favorite-list">
            {favoriteQuests.map((quest) => (
              <div key={quest.id} className="favorite-item">
                <div>
                  <span>
                    {quest.emoji} {quest.title}
                  </span>
                  <small>
                    {quest.city} · {quest.minutes} мин
                  </small>
                </div>
                <button
                  className="remove-button"
                  onClick={() => toggleFavorite(quest.id)}
                  aria-label={`Убрать ${quest.title} из избранного`}
                >
                  ♥
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <section className="section not-found">
      <h2>Страница не найдена</h2>
      <p>Кажется, такого маршрута нет.</p>
      <Link className="button button--dark" to="/">
        Вернуться в каталог
      </Link>
    </section>
  );
}

export default function App() {
  const [favoriteIds, setFavoriteIds] = useState(() => readList(favoritesKey));
  const [plans, setPlans] = useState(() => readList(plansKey));
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const favoritesSaved = saveList(favoritesKey, favoriteIds);
    const plansSaved = saveList(plansKey, plans);
    setStorageError(!favoritesSaved || !plansSaved);
  }, [favoriteIds, plans]);

  function toggleFavorite(id) {
    setFavoriteIds((previous) =>
      previous.includes(id)
        ? previous.filter((favoriteId) => favoriteId !== id)
        : [...previous, id]
    );
  }

  function addPlan(title, cityId) {
    const plan = { id: crypto.randomUUID(), title, cityId };
    setPlans((previous) => [...previous, plan]);
  }

  function removePlan(id) {
    setPlans((previous) => previous.filter((plan) => plan.id !== id));
  }

  function addQuestToPlan(quest) {
    const city = cities.find((item) => item.name === quest.city);
    addPlan(quest.title, city?.id || 'almaty');
  }

  return (
    <div className="app">
      <Header />

      <main className="container">
        {storageError && (
          <div className="storage-warning">
            Не удалось сохранить данные в браузере.
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <CatalogPage
                favoriteIds={favoriteIds}
                toggleFavorite={toggleFavorite}
                addPlan={addQuestToPlan}
              />
            }
          />
          <Route path="/weather" element={<WeatherPage />} />
          <Route
            path="/plans"
            element={
              <PlansPage
                plans={plans}
                addPlan={addPlan}
                removePlan={removePlan}
                favoriteIds={favoriteIds}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <span>QalaQuest ✦</span>
        <span>Придумай свой маршрут</span>
      </footer>
    </div>
  );
}
