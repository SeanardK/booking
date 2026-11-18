import classes from './Legend.module.css';

export function Legend({ timezone }: { timezone: string }) {
  return (
    <ul className={classes.legend} aria-label="Legend">
      <li className={classes.item}>
        <i className={classes.key} aria-hidden="true" />
        Free
      </li>
      <li className={classes.item}>
        <i className={`${classes.key} ${classes.mine}`} aria-hidden="true" />
        Yours
      </li>
      <li className={classes.item}>
        <i className={`${classes.key} ${classes.taken}`} aria-hidden="true" />
        Taken
      </li>
      <li className={classes.zone}>Times in {timezone}</li>
    </ul>
  );
}
